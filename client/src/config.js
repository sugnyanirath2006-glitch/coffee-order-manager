// Backend base URL. Empty locally (Vite proxy handles /api); set VITE_API_URL on Vercel/Netlify.
export const API = import.meta.env.VITE_API_URL || "";
export const getToken = () => localStorage.getItem("js-token");
export const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});
