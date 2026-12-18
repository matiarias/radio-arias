# Radio Atlas

Leer README.md y estas reglas antes de modificar el proyecto y antes de cada commit o push. Conservar la separación entre destino, emisora y preferencias. No presentar una simulación como audio real. Mantener privados materiales familiares sin autorización de publicación.

## Convenciones

- Node 24 y npm ci. Versiones y lockfile sincronizados. TypeScript estricto y alias @/. Next App Router con componentes de servidor por defecto. Aislar estado y APIs del navegador en cliente.
- Para UI leer y aplicar [DESIGN.md](DESIGN.md), incluida la revisión de interacción y accesibilidad.
- Evitar URLs de audio en preferencias y dependencias externas obligatorias para tests. Mantener el mapa regional de carga diferida sin detalle urbano.
- Tras npm ci, npm run skills:install restaura las cinco revisiones de skills-lock.json. No versionar .agents/skills ni editar hashes manualmente. Revisar origen, commit o digest y hash en cada actualización.
- Usar frontend-design para diseño, ui-taste para refinar y verificar la interfaz respetando Horizonte, modern-web-guidance para APIs del navegador, vercel-react-best-practices para React y Next y web-design-guidelines para revisar accesibilidad e interacción. Leer el SKILL.md pertinente antes de intervenir.
- Actualizar README.md y estas reglas si cambian arquitectura, comandos, dependencias relevantes o experiencia. Registrar autor, URL y licencia de imágenes públicas. Mantener originales y capturas privadas en assets/memorial. La publicación autorizada incluye data/memorial.json y las diez copias de public/memorial. No publicar sin autorización expresa.

## Cambios y CI

Seguir la convención de ramas del README y la plantilla de PR. No integrar en main sin autorización explícita. Explicar alcance, verificación, riesgos y reversión. Adjuntar evidencia visual para escritorio y móvil cuando corresponda y enlazar la CI del commit vigente. Nunca incluir secretos ni datos personales privados.

Ejecutar los controles del README. Mantener auditoría separada sin correcciones automáticas y el digest de la imagen Playwright alineado con la dependencia. Reproducir E2E sobre build de producción. No omitir hooks ni flexibilizar reglas para sortear fallos.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

El índice geográfico se genera con npm run geo:refresh. No editar los JSON manualmente. Mantener el origen y la licencia en CREDITS.md.
Radio Browser se consulta solo desde el servidor. Las rutas de catálogo devuelven metadatos sin URLs de audio. La ruta de escucha recibe un UUID FM y redirige al navegador a la señal HTTPS resuelta por Radio Browser. Separar coincidencias de texto, proximidad y región. En pruebas usar respuestas controladas.
Las luces usan conteos geográficos generados con npm run map:refresh. Mantener un solo directorio FM con favoritos por UUID. No agregar reproducción simulada.

## Entrega

Mantener README.md y README.en.md sincronizados, con enlaces recíprocos y capturas equivalentes. Revisar las guías al cambiar convenciones. Mostrar resultados antes de cada commit. No publicar material familiar en capturas de PR. Conservar cambios locales y esperar indicaciones para push, PR, merge y despliegue.

## Reproducción y datos

- Iniciar audio únicamente por acción explícita. Sin selección abrir el selector de Onda. No persistir URLs. Validar página oficial y permiso de altas en lib/live.ts. Reservar medios de prueba para E2E.
- Mantener la señal anterior hasta playing. Al fallar conservarla si sigue activa u ofrecer Reintentar. Detener libera ambas conexiones. Probar pausas externas, bloqueo, cambios rápidos, volumen y recarga en silencio.
- TanStack Query y fetch para JSON cliente. Incluir filtros en claves y excluir coordenadas personales de caché y registros. Geolocalización con permiso. Probar respuestas demoradas y distinguir exploración de ubicación confirmada. Mantener coincidencias locales al ampliar la región y reintento si falta HTTPS.
- Sincronizar lib/messages.ts y etiquetas accesibles en /es y /en. Revisar filtros, fecha de cobertura y ubicaciones guardadas.
- Fotos remotas por ID canónico. Validar encuadre, localidad, fuente, créditos y licencia. Sincronizar data/photos.json y CSV. Verificar estabilidad de portada al renovar y al volver.
