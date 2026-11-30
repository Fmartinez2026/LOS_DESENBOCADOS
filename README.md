# LOS_DESENBOCADOS
proyecto de frontendLOS_DESENBOCADOS

| Nombre | Rol ágil |

|Omar Grimaldy|SM|
|Juan Ramos| QA|
|Francisco Martinez|Dev|
|Fabian Neira|PO|
-----------------------------------------------------

Proyecto de Desarrollo de Frontend orientado al turismo
sostenible en La Araucanía.

La aplicación permite explorar rutas turísticas, senderos,
emprendimientos locales, reseñas y biodiversidad de la zona,
promoviendo un turismo accesible y sostenible.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- React
- Vite
- React Router
- JSON Server
- Git y GitHub

## Cómo ejecutar el proyecto

Desde la raíz del repositorio:

    cd app
    npm install

Terminal 1 - API propia:

    npm run api

Terminal 2 - Aplicación React:

    npm run dev

## API pública externa

| Campo | Información |
|---|---|
| Nombre | iNaturalist |
| URL base | https://api.inaturalist.org/v1 |
| Endpoint | /observations |
| Autenticación | No requiere |
| Vista | Inicio |
| Componente | Biodiversidad.jsx |
| Utilidad | Conocer especies de flora y fauna observadas cerca de Temuco. |

### Endpoint utilizado

https://api.inaturalist.org/v1/observations?lat=-38.74&lng=-72.60&radius=10&quality_grade=research&photos=true&per_page=6&locale=es

### Funcionamiento

El componente Biodiversidad.jsx consume la API pública
de iNaturalist mediante fetch dentro de useEffect.

Muestra hasta seis observaciones de flora y fauna en un
radio de 10 kilómetros alrededor de Temuco.

Cada observación incluye:

- Fotografía de la especie.
- Nombre común.
- Nombre científico.
- Fecha de observación.
- Atribución de la fotografía.
- Enlace a la observación original.

El componente gestiona sus propios estados de carga,
error y ausencia de resultados, sin afectar el
funcionamiento del resto de la aplicación.

### Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Respuesta HTTP | 200 OK |
| CORS | Exitoso |
| Observaciones disponibles durante la prueba | 6785 |
| Observaciones recibidas | 6 |
| Visualización de datos | Correcta |
| Bloqueo de petición externa | Correcto |
| Manejo de errores | Correcto |
| Funcionamiento del resto de la vista | Correcto |

Fuente de información: https://www.inaturalist.org/

## Estado del proyecto

- Sprint actual: Sprint 3.
- API propia integrada.
- API pública externa integrada.
- Publicación en GitHub Pages en preparación.

## Tablero Kanban

https://trello.com/b/6a7dd26b8e693ac4aff6612d/losdesenbocados


## Enlace de despliegue

- [Sitio web estático](https://fmartinez2026.github.io/LOS_DESENBOCADOS/)
- [Aplicación React](https://fmartinez2026.github.io/LOS_DESENBOCADOS/aplicacion/)

Aplicación publicada mediante GitHub Pages.

