import { useEffect, useState } from "react";
import { supabase } from "../supabase.js";
import { AuthContext } from "./auth-context.js";

function traducirErrorAuth(error) {
  const codigo = String(error?.code || "").toLowerCase();
  const mensaje = String(error?.message || "").toLowerCase();

  if (
    codigo === "invalid_credentials" ||
    mensaje.includes("invalid login credentials")
  ) {
    return new Error("El correo o la contraseña son incorrectos.");
  }

  if (
    codigo === "weak_password" ||
    mensaje.includes("at least 6 characters") ||
    mensaje.includes("password should be at least 6")
  ) {
    return new Error("La contraseña debe tener al menos 6 caracteres.");
  }

  if (
    ["email_exists", "user_already_exists"].includes(codigo) ||
    mensaje.includes("already registered")
  ) {
    return new Error("Ya existe una cuenta registrada con ese correo.");
  }

  if (
    error?.name === "AuthRetryableFetchError" ||
    error instanceof TypeError
  ) {
    return new Error(
      "No se pudo conectar con el servicio de autenticación. Revisa tu conexión e inténtalo nuevamente."
    );
  }

  return new Error(
    "No se pudo completar la autenticación. Inténtalo nuevamente."
  );
}

function obtenerClienteSupabase() {
  if (!supabase) {
    throw new Error(
      "El servicio de autenticación no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY."
    );
  }

  return supabase;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    let activo = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      if (activo) {
        setUsuario(sesion?.user ?? null);
        setCargandoAuth(false);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!activo) return;

        if (error) {
          console.error("No se pudo recuperar la sesión de Supabase.", error);
          setUsuario(null);
        } else {
          setUsuario(data.session?.user ?? null);
        }

        setCargandoAuth(false);
      })
      .catch((error) => {
        if (!activo) return;

        console.error("No se pudo recuperar la sesión de Supabase.", error);
        setUsuario(null);
        setCargandoAuth(false);
      });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  async function iniciarSesion(correo, contrasena) {
    const cliente = obtenerClienteSupabase();

    try {
      const { data, error } = await cliente.auth.signInWithPassword({
        email: correo.trim(),
        password: contrasena,
      });

      if (error) throw error;

      setUsuario(data.user ?? null);
      return data;
    } catch (error) {
      throw traducirErrorAuth(error);
    }
  }

  async function registrarUsuario(nombre, correo, contrasena) {
    const cliente = obtenerClienteSupabase();

    if (contrasena.length < 6) {
      throw new Error("La contraseña debe tener al menos 6 caracteres.");
    }

    try {
      const { data, error } = await cliente.auth.signUp({
        email: correo.trim(),
        password: contrasena,
        options: {
          data: { nombre: nombre.trim() },
        },
      });

      if (error) throw error;

      if (data.user?.identities?.length === 0) {
        throw new Error("Ya existe una cuenta registrada con ese correo.");
      }

      setUsuario(data.session?.user ?? null);
      return data;
    } catch (error) {
      if (error.message === "Ya existe una cuenta registrada con ese correo.") {
        throw error;
      }

      throw traducirErrorAuth(error);
    }
  }

  async function cerrarSesion() {
    const cliente = obtenerClienteSupabase();

    try {
      const { error } = await cliente.auth.signOut();
      if (error) throw error;
      setUsuario(null);
    } catch (error) {
      throw traducirErrorAuth(error);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargandoAuth,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
