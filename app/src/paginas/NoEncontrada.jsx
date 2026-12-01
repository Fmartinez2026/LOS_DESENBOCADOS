import { Link } from "react-router";

export default function NoEncontrada() {
  return (
    <section className="content-section">
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe.</p>
      <Link to="/" className="btn btn-primary">
        Volver al inicio
      </Link>
    </section>
  );
}
