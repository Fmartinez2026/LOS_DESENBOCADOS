export const EN_PUBLICACION = import.meta.env.PROD;

const API_URL = (
  import.meta.env.VITE_API_URL ||
  (EN_PUBLICACION ? "" : "http://localhost:3001")
).replace(/\/+$/, "");

export async function fetchApi(path, options) {
  if (!API_URL) {
    throw new Error(
      "La API propia no está configurada en la versión publicada. Configura VITE_API_URL con una URL HTTPS."
    );
  }

  if (EN_PUBLICACION && !API_URL.startsWith("https://")) {
    throw new Error("La API publicada debe usar HTTPS.");
  }

  return fetch(`${API_URL}${path}`, options);
}
