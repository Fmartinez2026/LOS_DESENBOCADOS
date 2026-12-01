import { useEffect, useState } from "react";

const URL_CLIMA =
  "https://api.open-meteo.com/v1/forecast?latitude=-38.8&longitude=-71.3" +
  "&current=temperature_2m,wind_speed_10m,weather_code&timezone=America/Santiago";

function describirCielo(codigo) {
  if (codigo === 0) return "Despejado";
  if (codigo === 1) return "Mayormente despejado";
  if (codigo === 2) return "Parcialmente nublado";
  if (codigo === 3) return "Nublado";
  if (codigo === 45 || codigo === 48) return "Niebla";
  if (codigo >= 51 && codigo <= 57) return "Llovizna";
  if (codigo >= 61 && codigo <= 67) return "Lluvia";
  if (codigo >= 71 && codigo <= 77) return "Nieve";
  if (codigo >= 80 && codigo <= 82) return "Chubascos";
  if (codigo === 85 || codigo === 86) return "Chubascos de nieve";
  if (codigo >= 95) return "Tormenta";
  return "Condiciones desconocidas";
}

export default function Clima() {
  const [clima, setClima] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarClima() {
      try {
        const respuesta = await fetch(URL_CLIMA, {
          signal: controlador.signal,
        });
        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const datos = await respuesta.json();
        const actual = datos.current;
        if (
          !actual ||
          typeof actual.temperature_2m !== "number" ||
          typeof actual.wind_speed_10m !== "number" ||
          typeof actual.weather_code !== "number"
        ) {
          throw new Error("La respuesta no contiene datos actuales del clima.");
        }

        setClima(actual);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("No se pudo cargar el clima. Revisa tu conexión.");
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarClima();
    return () => controlador.abort();
  }, []);

  return (
    <section className="clima" aria-labelledby="titulo-clima">
      <h2 id="titulo-clima">Clima actual en La Araucanía</h2>
      <p className="clima-ubicacion">Referencia: sector cordillerano de Icalma.</p>

      {cargando && (
        <p className="estado" role="status">
          Cargando clima...
        </p>
      )}
      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}
      {clima && (
        <div className="clima-datos" aria-live="polite">
          <p>Temperatura: {clima.temperature_2m} °C</p>
          <p>Viento: {clima.wind_speed_10m} km/h</p>
          <p>Cielo: {describirCielo(clima.weather_code)}</p>
        </div>
      )}

      <p className="fuente">
        Fuente:{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
          Open-Meteo
        </a>
      </p>
    </section>
  );
}
