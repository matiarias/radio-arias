# Radio Arias

Leer README.md y estas reglas antes de modificar el proyecto y antes de cada commit o push. Conservar la separación entre destino, emisora y preferencias. No presentar una simulación como audio real. Mantener privados materiales familiares sin autorización de publicación.

## Convenciones

- Node 24 y npm ci. Versiones y lockfile sincronizados. TypeScript estricto y alias @/. Next App Router con componentes de servidor por defecto. Aislar estado y APIs del navegador en cliente.
- Tailwind y tokens semánticos, Manrope local, Motion con movimiento reducido. Mantener solo Horizonte y acento azul pervinca. Verificar contraste, teclado, foco, móvil y estados vacíos.
- Los datos de muestra se adaptan en el servidor. Evitar URLs de audio en preferencias y dependencias externas obligatorias para tests. Mantener el mapa regional de carga diferida sin detalle urbano.
- Tras npm ci, npm run skills:install restaura las cuatro revisiones de skills-lock.json. No versionar .agents/skills ni editar hashes manualmente. Revisar origen, commit y hash en cada actualización.
- Usar frontend-design para diseño, modern-web-guidance para APIs del navegador, vercel-react-best-practices para React y Next y web-design-guidelines para revisar accesibilidad e interacción. Leer el SKILL.md pertinente antes de intervenir.
- Actualizar README.md y estas reglas si cambian arquitectura, comandos, dependencias relevantes o experiencia. Registrar autor, URL y licencia de cada imagen.

## Cambios y CI

Trabajar con ramas codex/ y la plantilla de PR. Explicar alcance, verificación, riesgos y reversión. Adjuntar evidencia visual para escritorio y móvil cuando corresponda y enlazar la CI del commit vigente. Nunca incluir secretos ni datos personales privados.

Ejecutar los controles del README. Mantener auditoría separada sin correcciones automáticas y el digest de la imagen Playwright alineado con la dependencia. Reproducir E2E sobre build de producción. No omitir hooks ni flexibilizar reglas para sortear fallos.
