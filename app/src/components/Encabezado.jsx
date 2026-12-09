import { useState } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../context/auth-context.js";

export default function Encabezado() {
  const { usuario, cargandoAuth, cerrarSesion } = useAuth();
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [errorSesion, setErrorSesion] = useState("");
  const enlaces = [
    { nombre: "Inicio", ruta: "/" },
    { nombre: "Rutas", ruta: "/rutas" },
    { nombre: "Emprendimientos", ruta: "/emprendimientos" },
  ];

  async function salir() {
    setErrorSesion("");
    setCerrandoSesion(true);

    try {
      await cerrarSesion();
    } catch (error) {
      setErrorSesion(
        error instanceof Error
          ? error.message
          : "No se pudo cerrar la sesión. Inténtalo nuevamente."
      );
    } finally {
      setCerrandoSesion(false);
    }
  }

  return (
    <header className="navbar">
      <nav className="nav-links" aria-label="Navegación principal">
        {enlaces.map((enlace) => (
          <NavLink
            key={enlace.ruta}
            to={enlace.ruta}
            end={enlace.ruta === "/"}
            className={({ isActive }) => (isActive ? "activo" : "")}
          >
            {enlace.nombre}
          </NavLink>
        ))}
      </nav>
      <div className="nav-auth">
        {cargandoAuth ? (
          <span className="usuario-navbar" role="status">
            Comprobando sesión...
          </span>
        ) : usuario ? (
          <>
            <span className="usuario-navbar">
              {usuario.user_metadata?.nombre || usuario.email}
            </span>
            <button
              className="btn btn-primary"
              type="button"
              onClick={salir}
              disabled={cerrandoSesion}
            >
              {cerrandoSesion ? "Cerrando..." : "Cerrar sesión"}
            </button>
          </>
        ) : (
          <NavLink className="btn btn-primary" to="/acceso">
            Iniciar sesión
          </NavLink>
        )}
        {errorSesion && (
          <span className="error-navbar" role="alert">
            {errorSesion}
          </span>
        )}
      </div>
    </header>
  );
}