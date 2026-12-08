export const EN_PUBLICACION = import.meta.env.PROD;

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(
  /\/+$/,
  ""
);
const TIEMPO_MAXIMO_ESPERA_MS = 90_000;

export class ErrorConexionApi extends Error {
  constructor(message) {
    super(message);
    this.name = "ErrorConexionApi";
  }
}

export async function fetchApi(path, options = {}) {
  if (EN_PUBLICACION && !API_URL.startsWith("https://")) {
    throw new Error(
      "La API publicada debe usar HTTPS. Configura VITE_API_URL con la URL de producción."
    );
  }

  const controlador = new AbortController();
  const senalExterna = options.signal;
  let tiempoAgotado = false;

  function cancelarSolicitud() {
    controlador.abort();
  }

  if (senalExterna?.aborted) {
    controlador.abort();
  } else {
    senalExterna?.addEventListener("abort", cancelarSolicitud, { once: true });
  }

  const temporizador = setTimeout(() => {
    tiempoAgotado = true;
    controlador.abort();
  }, TIEMPO_MAXIMO_ESPERA_MS);

  try {
    return await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controlador.signal,
    });
  } catch (error) {
    if (senalExterna?.aborted) {
      throw error;
    }

    if (tiempoAgotado) {
      throw new ErrorConexionApi(
        "La API está tardando demasiado en responder. Puede estar iniciándose; intenta nuevamente en unos momentos."
      );
    }

    if (error instanceof TypeError) {
      throw new ErrorConexionApi(
        "No se pudo conectar con la API. Revisa tu conexión y que el servidor esté disponible."
      );
    }

    throw error;
  } finally {
    clearTimeout(temporizador);
    senalExterna?.removeEventListener("abort", cancelarSolicitud);
  }
}
