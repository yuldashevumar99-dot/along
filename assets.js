// BASE_URL is "/" locally and "/along/" on GitHub Pages.
// The single-file build fills window.alongAssets with inlined files instead.
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export const asset = (path) => window.alongAssets?.[path] || base + path;
export const drinkImage = (id) => asset("/drink" + id + ".webp");
export const songUrl = (id) => asset("/song" + id + ".mp3");