import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/auth-context.js";

export default function Acceso() {
  const { usuario, cargandoAuth, iniciarSesion, registrarUsuario } = useAuth();
  const navegar = useNavigate();
  const [modo, setModo] = useState("iniciar");
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const esRegistro = modo === "registro";

  useEffect(() => {
    if (!cargandoAuth && usuario) {
      navegar("/rutas", { replace: true });
    }
  }, [cargandoAuth, usuario, navegar]);

  function cambiarModo() {
    setModo(esRegistro ? "iniciar" : "registro");
    setError("");
    setMensaje("");
  }

  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError("");
    setMensaje("");
    setEnviando(true);

    try {
      if (esRegistro) {
        const resultado = await registrarUsuario(nombre, correo, contrasena);
        if (resultado.session) {
          navegar("/rutas", { replace: true });
        } else {
          setMensaje(
            "Cuenta creada. Revisa tu correo para confirmar la dirección antes de iniciar sesión."
          );
        }
      } else {
        await iniciarSesion(correo, contrasena);
        navegar("/rutas", { replace: true });
      }
    } catch (errorFormulario) {
      setError(
        errorFormulario instanceof Error
          ? errorFormulario.message
          : "No se pudo completar la solicitud. Inténtalo nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="content-section">
      <div className="section-inner">
        <div className="acceso-panel">
          <header className="section-header">
            <p className="subtitle">Comunidad local</p>
            <h1>{esRegistro ? "Crear cuenta" : "Iniciar sesión"}</h1>
            <p>
              {esRegistro
                ? "Regístrate para participar en la comunidad de Ecorutas."
                : "Ingresa para continuar en Ecorutas La Araucanía."}
            </p>
          </header>

          {cargandoAuth ? (
            <p className="estado" role="status">
              Comprobando tu sesión...
            </p>
          ) : usuario ? (
            <p className="estado" role="status">
              Sesión activa. Redirigiendo a las rutas...
            </p>
          ) : (
            <form
              className="formulario-resena acceso-form"
              onSubmit={enviarFormulario}
            >
              {esRegistro && (
                <>
                  <label htmlFor="acceso-nombre">Nombre</label>
                  <input
                    id="acceso-nombre"
                    className="form-input"
                    type="text"
                    autoComplete="name"
                    required
                    value={nombre}
                    onChange={(evento) => setNombre(evento.target.value)}
                  />
                </>
              )}

              <label htmlFor="acceso-correo">Correo electrónico</label>
              <input
                id="acceso-correo"
                className="form-input"
                type="email"
                autoComplete="email"
                required
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
              />

              <label htmlFor="acceso-contrasena">Contraseña</label>
              <input
                id="acceso-contrasena"
                className="form-input"
                type="password"
                autoComplete={esRegistro ? "new-password" : "current-password"}
                minLength={esRegistro ? 6 : undefined}
                required
                value={contrasena}
                onChange={(evento) => setContrasena(evento.target.value)}
              />

              <button
                className="btn btn-primary"
                type="submit"
                disabled={enviando}
              >
                {enviando
                  ? "Procesando..."
                  : esRegistro
                    ? "Crear cuenta"
                    : "Iniciar sesión"}
              </button>

              {error && (
                <p className="estado error" role="alert">
                  {error}
                </p>
              )}
              {mensaje && (
                <p className="estado" role="status">
                  {mensaje}
                </p>
              )}

              <p className="acceso-alternar">
                {esRegistro ? "¿Ya tienes una cuenta?" : "¿Aún no tienes cuenta?"}{" "}
                <button
                  className="acceso-enlace"
                  type="button"
                  onClick={cambiarModo}
                  disabled={enviando}
                >
                  {esRegistro ? "Inicia sesión" : "Crear cuenta"}
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
