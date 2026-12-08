import { useEffect, useState } from "react";
import ListaRutas from "../components/ListaRutas.jsx";
import { ErrorConexionApi, fetchApi } from "../api.js";
import { useSearchParams } from "react-router";

export default function Rutas() {
  const [rutas, setRutas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [dificultad, setDificultad] = useState("todas");
  const [soloAccesibles, setSoloAccesibles] = useState(false);
  const [ordenDistancia, setOrdenDistancia] = useState("defecto");
  const [parametros, setParametros] = useSearchParams();

  const busqueda =
    parametros.get("busqueda")?.trim().toLocaleLowerCase("es") || "";

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarRutas() {
      try {
        const respuesta = await fetchApi("/rutas", {
          signal: controlador.signal,
        });
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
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
  }, []);

  if (cargando) {
    return (
      <section className="content-section">
        <div className="section-inner">
          <h1>Rutas y senderos</h1>
          <p className="estado" role="status">
            Cargando rutas...
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="content-section">
        <div className="section-inner">
          <h1>Rutas y senderos</h1>
          <p className="estado error" role="alert">
            {error}
          </p>
        </div>
      </section>
    );
  }

  const dificultades = ["todas", "baja", "media", "alta"];

  const rutasFiltradas = rutas
    .filter((ruta) =>
      dificultad === "todas" ? true : ruta.dificultad === dificultad
    )
    .filter((ruta) => (soloAccesibles ? Boolean(ruta.accesible) : true))
    .filter((ruta) =>
      ruta.nombre.toLocaleLowerCase("es").includes(busqueda)
    );

  const rutasOrdenadas = [...rutasFiltradas].sort((a, b) => {
    if (ordenDistancia === "asc") {
      return Number(a.distanciaKm) - Number(b.distanciaKm);
    }
    if (ordenDistancia === "desc") {
      return Number(b.distanciaKm) - Number(a.distanciaKm);
    }
    return 0;
  });

  const hayFiltrosActivos =
    dificultad !== "todas" ||
    soloAccesibles ||
    ordenDistancia !== "defecto" ||
    Boolean(busqueda);

  function limpiarFiltros() {
    setDificultad("todas");
    setSoloAccesibles(false);
    setOrdenDistancia("defecto");
    if (parametros.has("busqueda")) {
      const nuevos = new URLSearchParams(parametros);
      nuevos.delete("busqueda");
      setParametros(nuevos);
    }
  }

  return (
    <section className="content-section">
      <div className="section-inner">
        <header className="section-header">
          <p className="subtitle">Explora La Araucanía</p>
          <h1>Rutas y senderos</h1>
          <p>
            Encuentra un recorrido según dificultad, accesibilidad y distancia.
          </p>
        </header>

        <div className="controles-catalogo">
          <div
            className="filtros"
            role="group"
            aria-label="Filtrar rutas por dificultad y accesibilidad"
          >
            {dificultades.map((valor) => (
              <button
                key={valor}
                type="button"
                aria-pressed={dificultad === valor}
                onClick={() => setDificultad(valor)}
              >
                {valor === "todas"
                  ? "Todas"
                  : valor.charAt(0).toUpperCase() + valor.slice(1)}
              </button>
            ))}

            <button
              type="button"
              aria-pressed={soloAccesibles}
              onClick={() => setSoloAccesibles((activo) => !activo)}
            >
              Solo accesibles
            </button>
          </div>

          <div className="selector-orden">
            <label htmlFor="orden-distancia">Ordenar por distancia</label>
            <select
              id="orden-distancia"
              className="form-input"
              value={ordenDistancia}
              onChange={(e) => setOrdenDistancia(e.target.value)}
            >
              <option value="defecto">Orden original</option>
              <option value="asc">Más cortas primero</option>
              <option value="desc">Más largas primero</option>
            </select>
          </div>
        </div>

        <div className="resumen-catalogo">
          <p role="status">
            Mostrando {rutasOrdenadas.length} de {rutas.length} rutas
          </p>
          {hayFiltrosActivos && (
            <button
              type="button"
              className="btn btn-limpiar"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <ListaRutas
          rutas={rutasOrdenadas}
          titulo={
            busqueda
              ? `Resultados para "${parametros.get("busqueda")}"`
              : "Rutas disponibles"
          }
        />
      </div>
    </section>
  );
}