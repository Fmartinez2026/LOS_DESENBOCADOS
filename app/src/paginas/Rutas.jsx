import { useEffect, useState } from "react";
import ListaRutas from "../components/ListaRutas.jsx";
import { fetchApi } from "../api.js";
import { useSearchParams } from "react-router";

export default function Rutas() {
  const [rutas, setRutas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [dificultad, setDificultad] = useState("todas");
  const [parametros] = useSearchParams();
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
            "No se pudieron cargar las rutas. Inicia la API con npm run api o configura la API publicada."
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
          <p className="estado" role="status">Cargando rutas...</p>
        </div>
      </section>
    );
  }
  if (error) {
    return (
      <section className="content-section">
        <div className="section-inner">
          <h1>Rutas y senderos</h1>
          <p className="estado error" role="alert">{error}</p>
        </div>
      </section>
    );
  }

  const dificultades = ["todas", "baja", "media", "alta"];
  const rutasPorDificultad =
    dificultad === "todas"
      ? rutas
      : rutas.filter((ruta) => ruta.dificultad === dificultad);
  const rutasFiltradas = rutasPorDificultad.filter((ruta) =>
    ruta.nombre.toLocaleLowerCase("es").includes(busqueda)
  );

  return (
    <section className="content-section">
      <div className="section-inner">
        <header className="section-header">
          <p className="subtitle">Explora La Araucanía</p>
          <h1>Rutas y senderos</h1>
          <p>Encuentra un recorrido según el nivel de dificultad.</p>
        </header>
        <div
          className="filtros"
          role="group"
          aria-label="Filtrar rutas por dificultad"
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
        </div>
        <ListaRutas
          rutas={rutasFiltradas}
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