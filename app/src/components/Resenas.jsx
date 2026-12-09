import FormularioResena from "./FormularioResena.jsx";
import { useEffect, useState } from "react";
import { ErrorConexionApi, fetchApi } from "../api.js";
import { Link } from "react-router";
import { useAuth } from "../context/auth-context.js";

export default function Resenas({ rutaId }) {
  const { usuario, cargandoAuth } = useAuth();
  const [resenas, setResenas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [errorEliminar, setErrorEliminar] = useState("");
  const [eliminandoId, setEliminandoId] = useState(null);
  const [actualizacion, setActualizacion] = useState(0);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarResenas() {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetchApi(`/resenas?rutaId=${rutaId}`, {
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
          throw new Error("La respuesta no contiene una lista");
        }

        setResenas(datos);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err instanceof ErrorConexionApi
              ? err.message
              : "No se pudieron cargar las reseñas."
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarResenas();

    return () => controlador.abort();
  }, [rutaId, actualizacion]);

  function perteneceAlUsuario(resena) {
    if (!usuario) return false;
    if (resena.userId && resena.userId === usuario.id) return true;

    const correoResena = String(resena.correoAutor || "")
      .trim()
      .toLocaleLowerCase("es");
    const correoUsuario = String(usuario.email || "")
      .trim()
      .toLocaleLowerCase("es");

    return Boolean(correoResena && correoUsuario === correoResena);
  }

  async function eliminarResena(resena) {
    setErrorEliminar("");

    if (!perteneceAlUsuario(resena)) {
      setErrorEliminar("Solo puedes eliminar reseñas de tu propia cuenta.");
      return;
    }

    setEliminandoId(resena.id);

    try {
      const respuesta = await fetchApi(`/resenas/${resena.id}`, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      setActualizacion((valor) => valor + 1);
    } catch (err) {
      setErrorEliminar(
        err instanceof ErrorConexionApi
          ? err.message
          : "No se pudo eliminar la reseña. Revisa que la API esté activa."
      );
    } finally {
      setEliminandoId(null);
    }
  }

  const sumaCalificaciones = resenas.reduce(
    (total, resena) => total + Number(resena.calificacion || 0),
    0
  );

  const promedio =
    resenas.length > 0
      ? (sumaCalificaciones / resenas.length).toFixed(1)
      : null;

  return (
    <section className="resenas" aria-label="Reseñas de la ruta">
      <h2>Reseñas de visitantes</h2>

      {!cargando && !error && promedio !== null && (
        <p className="resumen-resenas" role="status">
          <strong>Promedio:</strong> {promedio} / 5 ({resenas.length}{" "}
          {resenas.length === 1 ? "reseña" : "reseñas"})
        </p>
      )}

      {cargandoAuth ? (
        <p className="estado" role="status">
          Comprobando sesión...
        </p>
      ) : usuario ? (
        <FormularioResena
          rutaId={rutaId}
          onCreada={() => setActualizacion((valor) => valor + 1)}
        />
      ) : (
        <p className="estado">
          Para publicar una reseña,{" "}
          <Link to="/acceso">inicia sesión o crea una cuenta</Link>.
        </p>
      )}

      {cargando ? (
        <p className="estado" role="status">
          Cargando reseñas...
        </p>
      ) : error ? (
        <p className="estado error" role="alert">
          {error}
        </p>
      ) : resenas.length === 0 ? (
        <p>Esta ruta todavía no tiene reseñas.</p>
      ) : (
        resenas.map((resena) => (
          <article className="resena" key={resena.id}>
            <p>
              <strong>Calificación:</strong> {resena.calificacion}/5
            </p>

            <p>{resena.comentario}</p>

            {resena.autor && (
              <p>
                <small>Publicado por {resena.autor}</small>
              </p>
            )}

            <p>
              <small>Fecha: {resena.fecha}</small>
            </p>

            {perteneceAlUsuario(resena) && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={eliminandoId !== null}
                onClick={() => eliminarResena(resena)}
                aria-label={`Eliminar reseña ${resena.id}`}
              >
                {eliminandoId === resena.id
                  ? "Eliminando..."
                  : "Eliminar reseña"}
              </button>
            )}
          </article>
        ))
      )}

      {errorEliminar && (
        <p className="estado error" role="alert">
          {errorEliminar}
        </p>
      )}
    </section>
  );
}