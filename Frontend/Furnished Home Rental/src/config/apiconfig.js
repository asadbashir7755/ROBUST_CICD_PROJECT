// In Vite, environment variables must start with VITE_ to be exposed to the frontend.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Derive BASE_URL from API_BASE_URL by removing the trailing /api
export const BASE_URL = API_BASE_URL.endsWith('/api')
    ? API_BASE_URL.slice(0, -4)
    : API_BASE_URL;
