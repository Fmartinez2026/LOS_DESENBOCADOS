# Los Desenvocados — Ecorutas La Araucanía

Proyecto de turismo sostenible para descubrir rutas, biodiversidad y
emprendimientos locales de La Araucanía.

## Enlaces

- Repositorio: [Fmartinez2026/LOS_DESENBOCADOS](https://github.com/Fmartinez2026/LOS_DESENBOCADOS)
- Sitio estático: [GitHub Pages](https://fmartinez2026.github.io/LOS_DESENBOCADOS/)
- Aplicación React: [Ecorutas](https://fmartinez2026.github.io/LOS_DESENBOCADOS/aplicacion/)

## Equipo

| Integrante | Rol |
|---|---|
| Omar Grimaldy | Scrum Master |
| Juan Ramos | QA |
| Francisco Martinez | Developer |
| Fabian Neira | Product Owner |

## Requisitos

- Node.js compatible con la versión de Vite del proyecto.
- npm.

## Instalación y ejecución local

Desde la raíz del repositorio:

```sh
cd app
npm ci
```

Inicia cada proceso en una terminal separada, ambas ubicadas en `app/`:

```sh
npm run api
```

La API JSON Server queda disponible en `http://localhost:3001`.

```sh
npm run dev
```

Vite muestra en la terminal la dirección local de la aplicación.

## Vistas y persistencia

- **Inicio:** rutas destacadas, clima actual y observaciones de biodiversidad.
- **Listado de rutas:** búsqueda por nombre, filtros por dificultad y accesibilidad, ordenamiento por distancia, contador de resultados y limpieza de filtros.
- **Detalle de ruta:** contenido dinámico mediante `/rutas/:id`, información del sendero y reseñas asociadas.
- **Reseñas:** creación, eliminación, promedio dinámico de calificaciones y cantidad de reseñas.
- **Emprendimientos:** catálogo local con filtros por categoría, búsqueda por nombre, descripción y ubicación, contador de resultados y limpieza de filtros.
React Router usa `HashRouter` para permitir recargar vistas internas en GitHub
Pages sin depender de un fallback del servidor estático. El estado de la
interfaz se mantiene con `useState`; las cargas de API se realizan con
`useEffect`.

JSON Server usa `app/db.json` como persistencia local. Las reseñas se pueden
crear y eliminar; los cambios sobreviven al refresco mientras se conserve ese
archivo. La API local **no se despliega en GitHub Pages**. Para servir datos en
producción, hay que desplegar un backend compatible, habilitar CORS para el
sitio y definir `VITE_API_URL` con su URL HTTPS antes de compilar. Sin eso, la
interfaz informa que la API no está disponible y conserva operativas las
secciones que no dependen de ella.

## APIs externas

Ambas APIs se consultan con `fetch` desde `useEffect`, tienen estados
independientes de carga y error y no requieren una API key.

| Información | API y endpoint | Fuente |
|---|---|---|
| Clima actual de Icalma | [Open-Meteo](https://api.open-meteo.com/v1/forecast?latitude=-38.8&longitude=-71.3&current=temperature_2m,wind_speed_10m,weather_code&timezone=America/Santiago) | [Open-Meteo](https://open-meteo.com/) |
| Observaciones de flora y fauna cerca de Temuco | [iNaturalist API](https://api.inaturalist.org/v1/observations?lat=-38.74&lng=-72.60&radius=10&quality_grade=research&photos=true&per_page=6&locale=es) | [iNaturalist](https://www.inaturalist.org/) |

Los endpoints externos usan HTTPS; cada sección muestra la fuente de sus
datos. Las fotografías de observaciones conservan la atribución disponible de
iNaturalist.

## Decisiones de despliegue

- Vite compila con base `/LOS_DESENBOCADOS/aplicacion/` y escribe directamente
  en la carpeta versionada `aplicacion/`.
- `HashRouter` mantiene cada URL de vista bajo el subdirectorio del proyecto y
  evita respuestas 404 al recargar.
- La página estática raíz enlaza a `./aplicacion/`.
- La API propia es local; solo se puede usar desde producción configurando una
  API HTTPS desplegada mediante `VITE_API_URL`.

## Build y sincronización de `aplicacion/`

Para regenerar los archivos publicados con el último código de `main`:

```sh
git switch main
git pull --ff-only origin main
cd app
npm ci
npm run build
cd ..
git status --short
git add aplicacion
git commit -m "build: update GitHub Pages app"
git push origin main
```

`npm run build` limpia y vuelve a generar `../aplicacion`; no copies archivos
manualmente. Comprueba el diff y que solo incluya el build esperado antes de
confirmar.

Para validar antes del merge, desde `app/`:

```sh
npm run lint
npm run build
```
