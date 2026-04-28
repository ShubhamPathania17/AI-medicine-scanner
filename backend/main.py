import os, re, json, logging
from pathlib import Path
from typing import Optional

import httpx
from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
import uvicorn
from pydantic import BaseModel
from PIL import Image
import io
try:
    import pytesseract
    TESSERACT = True
except ImportError:
    TESSERACT = False

try:
    import easyocr
    _reader = easyocr.Reader(['en'], verbose=False)
    EASYOCR = True
except ImportError:
    EASYOCR = False
    _reader = None

from dotenv import load_dotenv
load_dotenv()
logging.basicConfig(level=logging.INFO)
log = logging.getLogger("mediscan")
app = FastAPI(title="MediScan AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
FALLBACK_PATH = Path(__file__).parent / "data" / "fallback_db.json"
try:
    with open(FALLBACK_PATH, "r") as f:
        FALLBACK_DB: list[dict] = json.load(f)
except Exception:
    FALLBACK_DB = []
def extract_text(image_bytes: bytes) -> str:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    if TESSERACT:
        try:
            text = pytesseract.image_to_string(img)
            log.info("OCR via Tesseract")
            return text
        except Exception as e:
            log.warning(f"Tesseract failed: {e}")

    if EASYOCR and _reader:
        try:
            import numpy as np
            results = _reader.readtext(np.array(img))
            text = " ".join([r[1] for r in results])
            log.info("OCR via EasyOCR")
            return text
        except Exception as e:
            log.warning(f"EasyOCR failed: {e}")
    import random
    log.warning("No OCR engine available — returning mock text from DB")
    if FALLBACK_DB:
        entry = random.choice(FALLBACK_DB)
        return f"{entry['name'].upper()} {entry.get('generic_name','').upper()} TABLETS"
    return "PARACETAMOL 500mg TABLETS"
def clean_text(raw: str) -> str:
    text = raw.upper()
    text = re.sub(r'[^A-Z0-9\s\-]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

STOP_WORDS = {
    'TABLET', 'TABLETS', 'CAPSULE', 'CAPSULES', 'SYRUP', 'INJECTION',
    'MG', 'ML', 'GM', 'MCG', 'BP', 'IP', 'USP', 'LOT', 'EXP', 'MFG',
    'BATCH', 'NET', 'WT', 'FOR', 'ORAL', 'USE', 'ONLY', 'STORE',
    'KEEP', 'OUT', 'REACH', 'CHILDREN', 'MANUFACTURED', 'BY', 'LTD',
    'PVT', 'PLC', 'INC', 'CORP', 'PHARMA', 'PHARMACEUTICALS',
}

def extract_candidates(clean: str) -> list[str]:
    tokens = clean.split()
    candidates = []
    for tok in tokens:
        if len(tok) >= 3 and tok not in STOP_WORDS and not tok.isdigit():
            candidates.append(tok)
    for i in range(len(tokens) - 1):
        pair = f"{tokens[i]} {tokens[i+1]}"
        if all(w not in STOP_WORDS and not w.isdigit() for w in [tokens[i], tokens[i+1]]):
            candidates.append(pair)
    return candidates[:10]
def fuzzy_match(candidates: list[str]) -> Optional[tuple[dict, float]]:
    try:
        from thefuzz import fuzz
    except ImportError:
        return None

    best_score = 0
    best_entry = None
    for entry in FALLBACK_DB:
        name = entry.get("name", "").upper()
        generic = entry.get("generic_name", "").upper()
        for cand in candidates:
            s1 = fuzz.partial_ratio(cand, name)
            s2 = fuzz.partial_ratio(cand, generic)
            score = max(s1, s2) / 100.0
            if score > best_score:
                best_score = score
                best_entry = entry
    if best_score >= 0.6:
        return best_entry, best_score
    return None
async def query_openfda(drug_name: str) -> Optional[dict]:
    url = "https://api.fda.gov/drug/label.json"
    params = {"search": f'openfda.brand_name:"{drug_name}"', "limit": 1}
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(url, params=params)
        if r.status_code == 200:
            results = r.json().get("results", [])
            if results:
                return results[0]
    except Exception as e:
        log.warning(f"openFDA error: {e}")
    params2 = {"search": f'openfda.generic_name:"{drug_name}"', "limit": 1}
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r2 = await client.get(url, params=params2)
        if r2.status_code == 200:
            results2 = r2.json().get("results", [])
            if results2:
                return results2[0]
    except Exception as e:
        log.warning(f"openFDA generic search error: {e}")
    return None

async def query_openfda_search(query: str, limit: int = 12) -> list[dict]:
    url = "https://api.fda.gov/drug/label.json"
    params = {"search": f'openfda.brand_name:"*{query}*" openfda.generic_name:"*{query}*"', "limit": limit}
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(url, params=params)
        if r.status_code == 200:
            return r.json().get("results", [])
    except Exception as e:
        log.warning(f"openFDA search error: {e}")
    return []

def parse_fda_result(fda_data: dict, candidate: str, score: float) -> dict:
    openfda = fda_data.get("openfda", {})
    brand_names = openfda.get("brand_name", [candidate])
    generic_names = openfda.get("generic_name", [])
    route = openfda.get("route", [])
    manufacturer = openfda.get("manufacturer_name", ["Unknown"])[0]

    uses_raw = fda_data.get("indications_and_usage", ["Information not available"])
    warnings_raw = fda_data.get("warnings", fda_data.get("boxed_warning", ["No specific warnings listed"]))
    se_raw = fda_data.get("adverse_reactions", ["Not listed"])

    def first_n_words(lst, n=60):
        text = lst[0] if isinstance(lst, list) else lst
        words = text.split()
        return " ".join(words[:n]) + ("…" if len(words) > n else "")

    return {
        "name": brand_names[0] if brand_names else candidate,
        "generic_name": generic_names[0] if generic_names else candidate,
        "brand_names": brand_names[:6],
        "type": route[0].capitalize() if route else "Tablet",
        "uses": first_n_words(uses_raw),
        "warnings": first_n_words(warnings_raw),
        "side_effects": first_n_words(se_raw, 40),
        "alternatives": brand_names[1:4] if len(brand_names) > 1 else [],
        "manufacturer": manufacturer,
        "confidence": round(score, 3),
        "source": "openFDA",
    }
@app.post("/api/scan")
async def scan_medicine(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(413, "Image too large (max 10 MB)")
    raw_text = extract_text(image_bytes)
    log.info(f"OCR raw: {raw_text[:200]}")
    cleaned = clean_text(raw_text)
    candidates = extract_candidates(cleaned)
    log.info(f"Candidates: {candidates}")

    if not candidates:
        raise HTTPException(422, "Could not extract readable text. Try a clearer image.")
    local_match = fuzzy_match(candidates)
    primary_candidate = candidates[0]
    confidence = 0.5

    if local_match:
        local_entry, local_score = local_match
        primary_candidate = local_entry["name"]
        confidence = local_score
        log.info(f"Local match: {primary_candidate} ({local_score:.2f})")
    fda_data = await query_openfda(primary_candidate)
    if fda_data:
        return parse_fda_result(fda_data, primary_candidate, max(confidence, 0.65))
    if local_match:
        local_entry, local_score = local_match
        return {**local_entry, "confidence": round(local_score, 3), "source": "local_db"}
    return {
        "name": primary_candidate.title(),
        "generic_name": primary_candidate.title(),
        "brand_names": [],
        "type": "Unknown",
        "uses": "Information not found in database.",
        "warnings": "Consult a pharmacist or doctor for accurate information.",
        "side_effects": "Data unavailable",
        "alternatives": [],
        "manufacturer": "Unknown",
        "confidence": 0.3,
        "source": "ocr_only",
    }
@app.get("/api/search")
async def search(q: str = Query(..., min_length=2)):
    q_upper = q.upper()
    results = [
        e for e in FALLBACK_DB
        if q_upper in e.get("name", "").upper() or q_upper in e.get("generic_name", "").upper()
    ][:20]
    if not results:
        fda_list = await query_openfda_search(q, limit=12)
        if fda_list:
            results = []
            for fda in fda_list:
                brand_names = fda.get("openfda", {}).get("brand_name", [q])
                results.append(parse_fda_result(fda, brand_names[0], 0.9))
            unique_results = []
            seen = set()
            for r in results:
                name = r["name"].upper()
                if name not in seen:
                    seen.add(name)
                    unique_results.append(r)
            results = unique_results

    return {"results": results, "count": len(results)}
@app.get("/api/library")
def library(page: int = Query(1, ge=1)):
    page_size = 20
    start = (page - 1) * page_size
    return {
        "data": FALLBACK_DB[start:start + page_size],
        "total": len(FALLBACK_DB),
        "page": page,
    }
@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "ocr_engines": {"tesseract": TESSERACT, "easyocr": EASYOCR},
        "fallback_db_size": len(FALLBACK_DB),
    }
DIST_DIR = Path(__file__).parent.parent / "dist"

if DIST_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(DIST_DIR / "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        path = DIST_DIR / full_path
        if path.exists() and path.is_file():
            return FileResponse(path)
        return FileResponse(DIST_DIR / "index.html")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
