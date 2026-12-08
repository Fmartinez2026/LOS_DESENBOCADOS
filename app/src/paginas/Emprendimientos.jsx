import { useEffect, useState } from "react";
import ListaEmprendimientos from "../components/ListaEmprendimientos.jsx";
import { ErrorConexionApi, fetchApi } from "../api.js";

export default function Emprendimientos() {
  const [emprendimientos, setEmprendimientos] = useState([]);
  const [categoria, setCategoria] = useState("todas");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarEmprendimientos() {
      try {
        const respuesta = await fetchApi("/emprendimientos", {
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
          throw new Error("La respuesta no contiene una lista");
        }

        setEmprendimientos(datos);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err instanceof ErrorConexionApi
              ? err.message
              : "No se pudieron cargar los emprendimientos. Inicia la API con npm run api o configura la API publicada."
          );
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarEmprendimientos();

    return () => controlador.abort();
  }, []);

  const categorias = [
    ...new Set(
      emprendimientos.map((emprendimiento) => emprendimiento.categoria)
    ),
  ];

  const busquedaNormalizada = busqueda.trim().toLocaleLowerCase("es");

  const emprendimientosFiltrados = emprendimientos
    .filter((emprendimiento) =>
      categoria === "todas" ? true : emprendimiento.categoria === categoria
    )
    .filter((emprendimiento) => {
      if (!busquedaNormalizada) return true;
      const texto =
        `${emprendimiento.nombre} ${emprendimiento.descripcion} ${emprendimiento.ubicacion}`.toLocaleLowerCase(
          "es"
        );
      return texto.includes(busquedaNormalizada);
    });

  const hayFiltrosActivos =
    categoria !== "todas" || busquedaNormalizada !== "";

  function limpiarFiltros() {
    setCategoria("todas");
    setBusqueda("");
  }

  return (
    <section className="content-section">
      <div className="section-inner">
        <header className="section-header">
          <p className="subtitle">Comunidad local</p>
          <h1>Emprendimientos de La Araucanía</h1>
          <p>Conoce y apoya iniciativas locales de la región.</p>
        </header>

        {cargando ? (
          <p className="estado" role="status">
            Cargando emprendimientos...
          </p>
        ) : error ? (
          <p className="estado error" role="alert">
            {error}
          </p>
        ) : (
          <>
            <div className="controles-catalogo">
              <div
                className="filtros"
                role="group"
                aria-label="Filtrar emprendimientos por categoría"
              >
                <button
                  type="button"
                  aria-pressed={categoria === "todas"}
                  onClick={() => setCategoria("todas")}
                >
                  Todas
                </button>

                {categorias.map((valor) => (
                  <button
                    key={valor}
                    type="button"
                    aria-pressed={categoria === valor}
                    onClick={() => setCategoria(valor)}
                  >
                    {valor}
                  </button>
                ))}
              </div>

              <div className="buscador-inline">
                <label htmlFor="buscar-emprendimiento">
                  Buscar por nombre, servicio o comuna
                </label>
                <input
                  id="buscar-emprendimiento"
                  type="search"
                  className="form-input"
                  placeholder="Ej. Pucón, cabañas, gastronomía..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="resumen-catalogo">
              <p role="status">
                Mostrando {emprendimientosFiltrados.length} de{" "}
                {emprendimientos.length} emprendimientos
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

            <ListaEmprendimientos
              emprendimientos={emprendimientosFiltrados}
            />
          </>
        )}
      </div>
    </section>
  );
}