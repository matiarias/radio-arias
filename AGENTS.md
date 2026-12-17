# Radio Arias

Leer README.md y estas reglas antes de modificar el proyecto y antes de cada commit o push. Conservar la separación entre destino, emisora y preferencias. No presentar una simulación como audio real. Mantener privados materiales familiares sin autorización de publicación.

## Convenciones

- Node 24 y npm ci. Versiones y lockfile sincronizados. TypeScript estricto y alias @/. Next App Router con componentes de servidor por defecto. Aislar estado y APIs del navegador en cliente.
- Tailwind y tokens semánticos, DM Sans variable local, Motion con movimiento reducido. Usar el radio compartido --radius-button en todos los botones propios, sin sobrescribirlo por componente. Mantener solo Horizonte y acento azul pervinca. Verificar contraste, teclado, foco, móvil y estados vacíos.
- Los datos de muestra se adaptan en el servidor. Evitar URLs de audio en preferencias y dependencias externas obligatorias para tests. Mantener el mapa regional de carga diferida sin detalle urbano.
- Tras npm ci, npm run skills:install restaura las cinco revisiones de skills-lock.json. No versionar .agents/skills ni editar hashes manualmente. Revisar origen, commit o digest y hash en cada actualización.
- Usar frontend-design para diseño, ui-taste para refinar y verificar la interfaz respetando Horizonte, modern-web-guidance para APIs del navegador, vercel-react-best-practices para React y Next y web-design-guidelines para revisar accesibilidad e interacción. Leer el SKILL.md pertinente antes de intervenir.
- Actualizar README.md y estas reglas si cambian arquitectura, comandos, dependencias relevantes o experiencia. Registrar autor, URL y licencia de cada imagen.

## Cambios y CI

Usar ramas feat/, fix/, refactor/, chore/, docs/, test/ o ci/ según el cambio y la plantilla de PR. No integrar en main sin autorización explícita. Explicar alcance, verificación, riesgos y reversión. Adjuntar evidencia visual para escritorio y móvil cuando corresponda y enlazar la CI del commit vigente. Nunca incluir secretos ni datos personales privados.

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

## Convención permanente de entrega

Mantener README.md en español y README.en.md en inglés con enlaces recíprocos y las mismas capturas. En cada mejora revisar y actualizar README.md, AGENTS.md y las capturas de escritorio y móvil de los flujos afectados antes de hacer commit y push. Verificar visualmente los archivos y sus enlaces en el PR. Si no hay cambios de interfaz, documentar la razón y adjuntar evidencia técnica equivalente. Alinear nombres y descripciones de las FM a la izquierda. No ocultar los nombres del mapa con controles de usuario.
La ubicación se resuelve en el navegador con permiso, nunca registrar coordenadas personales. No publicar texto del espacio memorial reservado al pie hasta que se apruebe el contenido. Renovar nueve sugerencias sin modificar la primera ciudad detectada ni la selección actual. El recorrido tiene diez lugares.

## Audio

No ofrecer audio de prueba en la aplicación. Reservar el WAV silencioso para E2E. Iniciar la escucha solo al tocar una emisora o pulsar Play. Verificar que las flechas mantengan la señal anterior hasta playing, que Detener libere ambas conexiones y que recargar permanezca en silencio. Las FM del directorio se reproducen desde las señales públicas indicadas por Radio Browser. Conservar la autorización documentada para las altas manuales en el registro fijo. Probar detención, persistencia de volumen y errores sin conectar radios externas.

Verificar extremos del volumen con puntero y teclado, foco y desplazamiento de Ver radios, estabilidad durante la geolocalización y transición de la portada en ambos modos de luz.

Probar navegación circular del reproductor, favoritos compartidos y silencio sin perder volumen. No confundir el cambio de emisora con desplazamiento temporal.
Mantener el reproductor enfocado en FM. No guardar URL en preferencias. Usar medios locales en CI y comprobar que detener o cambiar de canal desconecta el anterior.
Verificar la página oficial y el alcance del permiso de cada alta en lib/live.ts. Probar el inicio manual en Onda con un sustituto local antes de asignar src. Respetar movimiento reducido. Mantener el nombre y la ubicación completos en el contenido del pie, con elipsis visual cuando falte espacio. Ubicar el estado sobre el control, en una región de estado. Alinear el centro vertical de los controles con la ficha de emisora y el mezclador en escritorio.
No abrir sitios externos para escuchar ni guardar direcciones en favoritos. Mostrar el selector interno de Onda cuando todavía no hay una emisora elegida. Si falla un cambio, conservar la emisora que siga sonando. Si no hay otra activa, ofrecer Reintentar. Verificar también al restaurar la selección en localhost:3218.

El catálogo de fotos remotas utiliza el ID canónico de la localidad. Revisar ubicación, encuadre, créditos, licencia y la URL del proveedor antes de publicar metadatos. Mantener data/photos.json y los CSV de cada lote sincronizados. Probar el regreso a la ciudad y la estabilidad de la portada al renovar sugerencias.

Verificar pausas externas, bloqueo del navegador y cambios rápidos de emisora. Conservar las fichas locales al ampliar a la región y permitir reintentar aun cuando falte HTTPS en el catálogo.

Usar TanStack Query y fetch nativo para datos JSON del cliente. Incluir todos los filtros en las claves, mantener las coordenadas personales fuera de la caché y separar la reproducción. Probar el cambio de ciudad con respuestas demoradas. Distinguir la zona explorada de una ubicación confirmada.

Probar /es y /en en escritorio y móvil. Mantener lib/messages.ts y las etiquetas accesibles sincronizadas. Al cambiar de idioma conservar Onda y la emisora elegida. Validar el filtro del mapa, la fecha de cobertura y las ubicaciones guardadas.

Conservar las filas de emisora y la ficha de Onda sin fondo al pasar el puntero. Mostrar Play en lugar de la antena al apuntar o enfocar una FM sin seleccionar y mantener la marca de selección.
