import axios from 'axios';

const BASE = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:8000');

const api = axios.create({ baseURL: BASE, timeout: 30000 });

export async function scanImage(imageFile) {
  const form = new FormData();
  form.append('file', imageFile);
  const { data } = await api.post('/api/scan', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function searchMedicine(query) {
  const { data } = await api.get('/api/search', { params: { q: query } });
  return data;
}

export async function getLibrary(page = 1) {
  const { data } = await api.get('/api/library', { params: { page } });
  return data;
}

export async function checkHealth() {
  const { data } = await api.get('/api/health');
  return data;
}
