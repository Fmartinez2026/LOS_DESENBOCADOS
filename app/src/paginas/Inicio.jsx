import { useEffect, useState } from "react";
import { Link } from "react-router";
import BannerPrincipal from "../components/BannerPrincipal.jsx";
import ListaRutas from "../components/ListaRutas.jsx";
import { ErrorConexionApi, fetchApi } from "../api.js";
import Biodiversidad from "../components/Biodiversidad.jsx";
import Clima from "../components/Clima.jsx";

export default function Inicio() {
  const [rutas, setRutas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarRutas() {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetchApi("/rutas", {
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
          throw new Error("La respuesta no contiene una lista de rutas");
        }

        setRutas(datos);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err instanceof ErrorConexionApi
              ? err.message
              : "No se pudieron cargar las rutas. Inicia la API con npm run api o configura la API publicada."
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarRutas();

    return () => controlador.abort();
  }, [recargar]);

  const totalRutas = rutas.length;
  const rutasAccesibles = rutas.filter((ruta) => Boolean(ruta.accesible)).length;

  return (
    <>
      <BannerPrincipal
        titulo="Rutas sostenibles de La Araucanía"
        subtitulo="Senderos y emprendimientos cerca de Temuco"
      />

      {cargando ? (
        <p className="estado" role="status">
          Cargando rutas...
        </p>
      ) : error ? (
        <div className="estado error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setRecargar((valor) => valor + 1)}
          >
            Reintentar carga
          </button>
        </div>
      ) : (
        <>
          <p className="resumen-inicio" role="status">
            <strong>{totalRutas}</strong>{" "}
            {totalRutas === 1 ? "ruta disponible" : "rutas disponibles"} en la
            región · <strong>{rutasAccesibles}</strong>{" "}
            {rutasAccesibles === 1 ? "accesible" : "accesibles"}
          </p>
          <ListaRutas rutas={rutas.slice(0, 3)} />
        </>
      )}

      <Link to="/rutas" className="btn btn-primary boton-todas-rutas">
        Ver todas las rutas
      </Link>

      <Clima />
      <Biodiversidad />
    </>
  );
}