export const BACKEND_URL = import.meta.env.PROD
  ? (import.meta.env.VITE_BACKEND_URL || "https://nextt-grains-ikmj.vercel.app")
  : "http://localhost:5000";
