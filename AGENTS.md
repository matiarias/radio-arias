# Radio Arias

Leer README.md y estas reglas antes de modificar el proyecto y antes de cada commit o push. Conservar la separación entre destino, emisora y preferencias. No presentar una simulación como audio real. Mantener privados materiales familiares sin autorización de publicación.

## Convenciones

- Node 24 y npm ci. Versiones y lockfile sincronizados. TypeScript estricto y alias @/. Next App Router con componentes de servidor por defecto. Aislar estado y APIs del navegador en cliente.
- Tailwind y tokens semánticos, DM Sans variable local, Motion con movimiento reducido. Mantener solo Horizonte y acento azul pervinca. Verificar contraste, teclado, foco, móvil y estados vacíos.
- Los datos de muestra se adaptan en el servidor. Evitar URLs de audio en preferencias y dependencias externas obligatorias para tests. Mantener el mapa regional de carga diferida sin detalle urbano.
- Tras npm ci, npm run skills:install restaura las cuatro revisiones de skills-lock.json. No versionar .agents/skills ni editar hashes manualmente. Revisar origen, commit y hash en cada actualización.
- Usar frontend-design para diseño, modern-web-guidance para APIs del navegador, vercel-react-best-practices para React y Next y web-design-guidelines para revisar accesibilidad e interacción. Leer el SKILL.md pertinente antes de intervenir.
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
Radio Browser se consulta solo desde el servidor. No exponer URLs de señal. Separar coincidencias de texto, proximidad y región. En pruebas usar respuestas controladas.
Las luces usan conteos geográficos generados con npm run map:refresh. Mantener un solo directorio FM con favoritos por UUID. No agregar reproducción simulada.

## Convención permanente de entrega

En cada mejora revisar y actualizar README.md, AGENTS.md y las capturas de escritorio y móvil de los flujos afectados antes de hacer commit y push. Verificar visualmente los archivos y sus enlaces en el PR. Si no hay cambios de interfaz, documentar la razón y adjuntar evidencia técnica equivalente. Alinear nombres y descripciones de las FM a la izquierda. No ocultar los nombres del mapa con controles de usuario.
La ubicación se resuelve en el navegador con permiso, nunca registrar coordenadas personales. No publicar texto del espacio memorial reservado al pie hasta que se apruebe el contenido. Renovar sugerencias sin reiniciar la selección.

## Audio

Mantener la prueba de estática separada del directorio. Exigir inicio manual y autorización documentada para cada emisión y su contenido antes de integrarla. Probar detención, persistencia de volumen y errores sin conectar radios externas.
