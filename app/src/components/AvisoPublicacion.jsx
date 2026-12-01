import { EN_PUBLICACION } from "../api.js";

export default function AvisoPublicacion() {
  if (!EN_PUBLICACION) return null;
  return (
    <p className="aviso-publicacion" role="note">
      Estás viendo la versión publicada. Las rutas y reseñas requieren una API
      propia publicada y configurada con VITE_API_URL; las APIs externas se
      consultan en vivo.
    </p>
  );
}