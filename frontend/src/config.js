// Central API base URL. Set VITE_API_URL in .env / Vercel to your Hugging Face Space URL.
// Falls back to a local backend for development.
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';
