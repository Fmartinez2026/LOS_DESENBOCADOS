import Encabezado from "./components/Encabezado.jsx";
import PiePagina from "./components/PiePagina.jsx";
import AvisoPublicacion from "./components/AvisoPublicacion.jsx";
import { Route, Routes } from "react-router";
import Inicio from "./paginas/Inicio.jsx";
import Rutas from "./paginas/Rutas.jsx";
import DetalleRuta from "./paginas/DetalleRuta.jsx";
import Emprendimientos from "./paginas/Emprendimientos.jsx";
import NoEncontrada from "./paginas/NoEncontrada.jsx";
import Acceso from "./paginas/Acceso.jsx";

function App() {
  return (
    <>
      <a className="skip-link" href="#contenido-principal">
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido-principal">
        <AvisoPublicacion />

        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/rutas" element={<Rutas />} />
          <Route path="/rutas/:id" element={<DetalleRuta />} />
          <Route path="/emprendimientos" element={<Emprendimientos />} />
          <Route path="/acceso" element={<Acceso />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <PiePagina />
    </>
  );
}

export default App;
