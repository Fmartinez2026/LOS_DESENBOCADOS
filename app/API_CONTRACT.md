# Contrato de la API local

Base URL: `http://localhost:3001`. Desde `app/`, inicia JSON Server con:

```sh
npm run api
```

La API guarda cambios en `db.json`. GitHub Pages solo aloja archivos estáticos;
para conectar la aplicación publicada se necesita desplegar un backend
compatible, permitir CORS y configurar `VITE_API_URL` con una dirección HTTPS.

## Recursos y operaciones

| Método | Endpoint | Respuesta / uso |
|---|---|---|
| GET | `/rutas` | Lista de rutas |
| GET | `/rutas/:id` | Detalle de ruta; responde 404 si no existe |
| GET | `/emprendimientos` | Lista de emprendimientos |
| GET | `/resenas?rutaId=:id` | Reseñas asociadas a una ruta |
| POST | `/resenas` | Crea una reseña; `id` lo genera JSON Server |
| DELETE | `/resenas/:id` | Elimina una reseña |

Ejemplo de cuerpo para crear una reseña:

```json
{
  "rutaId": 1,
  "calificacion": 5,
  "comentario": "Una experiencia muy agradable.",
  "fecha": "2026-11-18",
  "autor": "Nombre de usuario",
  "userId": "id-del-usuario-supabase"
}
```

## Modelos

```ts
interface Ruta {
  id: number;
  nombre: string;
  imagen: string;
  alt: string;
  distanciaKm: number;
  dificultad: string;
  accesible: boolean;
}

interface Emprendimiento {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  ubicacion: string;
  imagen: string;
}

interface Resena {
  id: number;
  rutaId: number;
  calificacion: number;
  comentario: string;
  fecha: string;
  autor: string;
  userId: string;
  correoAutor?: string;
}
```

La lectura de reseñas es pública. La interfaz solo muestra el formulario a
usuarios autenticados y permite eliminar reseñas cuyo `userId` o `correoAutor`
coincida con su cuenta. Las nuevas reseñas guardan el `userId` y el nombre
visible, evitando almacenar el correo como campo adicional. JSON Server no
verifica la sesión ni aplica autorización en el endpoint `DELETE`; esta
comprobación de cliente no protege la API frente a solicitudes directas.
