import { useState } from "react";
import { useNavigate } from "react-router";

export default function Buscador({ placeholder }) {
  const [busqueda, setBusqueda] = useState("");
  const navegar = useNavigate();

  function buscar(evento) {
    evento.preventDefault();
    navegar(`/rutas?busqueda=${encodeURIComponent(busqueda.trim())}`);
  }

  return (
    <form className="buscador" onSubmit={buscar}>
      <label className="visually-hidden" htmlFor="busqueda-rutas">
        Buscar rutas por nombre
      </label>
      <input
        id="busqueda-rutas"
        type="search"
        className="form-input"
        placeholder={placeholder}
        value={busqueda}
        onChange={(evento) => setBusqueda(evento.target.value)}
      />
      <button className="btn btn-primary" type="submit">
        Buscar rutas
      </button>
    </form>
  );
}