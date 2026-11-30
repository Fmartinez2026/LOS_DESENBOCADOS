import { useEffect, useState } from "react";

const URL_BIODIVERSIDAD =
  "https://api.inaturalist.org/v1/observations" +
  "?lat=-38.74&lng=-72.60&radius=10" +
  "&quality_grade=research&photos=true" +
  "&per_page=6&locale=es";

export default function Biodiversidad() {
  const [observaciones, setObservaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarBiodiversidad() {
      try {
        const respuesta = await fetch(URL_BIODIVERSIDAD, {
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos.results)) {
          throw new Error("Respuesta inválida de iNaturalist");
        }

        setObservaciones(datos.results);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            "No se pudo cargar la biodiversidad. Revisa tu conexión."
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarBiodiversidad();

    return () => controlador.abort();
  }, []);

  return (
    <section
      className="biodiversidad"
      aria-labelledby="titulo-biodiversidad"
    >
      <h2 id="titulo-biodiversidad">
        Biodiversidad de Temuco
      </h2>

      <p>
        Descubre especies de flora y fauna observadas
        cerca de nuestras rutas.
      </p>

      {cargando && (
        <p className="estado" role="status">
          Cargando observaciones...
        </p>
      )}

      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && observaciones.length === 0 && (
        <p className="estado">
          No se encontraron observaciones en esta zona.
        </p>
      )}

      <div className="biodiversidad-grid">
        {observaciones.map((observacion) => {
          const nombre =
            observacion.taxon?.preferred_common_name ||
            observacion.taxon?.name ||
            "Especie sin identificar";

          const foto = observacion.photos?.[0];

          return (
            <article
              className="biodiversidad-card"
              key={observacion.id}
            >
              {foto?.url && (
                <img
                  src={foto.url.replace("/square.", "/medium.")}
                  alt={nombre}
                  loading="lazy"
                />
              )}

              <h3>{nombre}</h3>

              <p>
                <em>{observacion.taxon?.name}</em>
              </p>

              <p>
                Fecha: {observacion.observed_on || "No disponible"}
              </p>

              <p>
                Fotografía:{" "}
                {foto?.attribution ||
                  observacion.user?.login ||
                  "Autor no disponible"}
              </p>

              <a
                href={`https://www.inaturalist.org/observations/${observacion.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver observación
              </a>
            </article>
          );
        })}
      </div>

      <p className="fuente">
        Datos proporcionados por{" "}
        <a
          href="https://www.inaturalist.org/"
          target="_blank"
          rel="noopener noreferrer"
        >
          iNaturalist
        </a>
      </p>
    </section>
  );
}
