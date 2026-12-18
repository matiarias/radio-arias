# Radio Atlas · diseño e interacción

La marca usa Lejanía · Vuelta al mundo. El isotipo pervinca con punto blanco acompaña la palabra Atlas y el rótulo Radio en DM Sans. Mantener la misma silueta en app/icon.svg, la cabecera y las tarjetas sociales.

Leé esta guía junto con [AGENTS.md](AGENTS.md) antes de tocar la interfaz. El historial de docs/CONTINUIDAD.md describe decisiones pasadas. Para la UI vigente prevalece esta guía.

## Identidad

- Un solo tema, Horizonte. DM Sans variable local, fotografía, fondo noche, paneles oscuros y pervinca para interacción. Usar los tokens de app/globals.css y Tailwind. No reintroducir Luz ambiente.
- Reservar el ámbar para Homenaje. Micrófono #EACAA2, interacción #FFB499. En Estudio, nombre marfil y cierre en cursiva. Georgia es una excepción editorial local.
- El radio compartido --radius-button define la geometría base. No imponer fondos, sombras, cambios de radio ni cápsulas en hover. En controles transparentes cambiar color, subrayado o icono. Conservar las superficies propias de acciones primarias, estados seleccionados y controles del mapa.
- El foco de teclado debe ser visible y distinguible del hover. No quitar el contorno para esconder un fondo. Mantener objetivos de 44 px y etiquetas accesibles en botones de solo icono.
- Respetar prefers-reduced-motion en transiciones y animaciones. Verificar contraste, teclado, foco al cerrar, Escape, gestos, texto largo, errores, carga y estados vacíos en ES y EN, escritorio y móvil.

En pantallas táctiles, conservar el desplazamiento sin ampliar la página mediante gestos. Mantener la ampliación de fotos de Estudio y usar al menos 16 px en campos de búsqueda. Comprobar el ajuste a 320 px de ancho.

Al abrir un diálogo, enfocar el título. Buscar y Ciudades enfocan su campo de búsqueda. La vista ampliada enfoca la fotografía para anunciar su descripción. Conservar el indicador visible en controles enfocados con teclado.

## Recorrido y Onda

- Renovar nueve de diez destinos conservando el primero y la selección. Verificar estabilidad al geolocalizar y renovar, foco de Ver radios y etiquetas del mapa libres de controles.
- Alinear emisora y descripción a la izquierda. Filas y ficha de Onda sin fondo al apuntar. En FM sin seleccionar sustituir antena por Play al apuntar o enfocar. Conservar la marca de selección.
- Mantener nombre y ubicación completos en el DOM con elipsis visual si falta espacio. Estado accesible encima del control. Centrar controles, ficha y mezclador verticalmente en escritorio.
- Validar volumen con teclado y puntero, silencio reversible, cambio circular, favoritos y continuidad al cambiar idioma.

## Estudio

En escritorio reservá la altura de Estudio desde la carga y mantené las miniaturas visibles sin desplazar el diálogo. Si el texto ampliado supera la altura disponible, preservá el acceso a la carta. En móvil permití el desplazamiento vertical.

Homenaje abre la fila de enlaces informativos al final del contenido, con micrófono y texto también en móvil. Al abrir el diálogo continúa la FM. Mantener el encuadre cinematográfico, miniaturas, contador y ampliación explícita, sin dial ni avance automático. Las flechas y el gesto cambian de foto. Escape cierra primero la ampliación y luego el homenaje. Conservar el foco en el control de origen.

La dedicatoria y las diez fotos de public/memorial están aprobadas. Ninguna captura con material familiar se agrega a Git. Usar evidencia privada local y capturas públicas solo del estado sin material familiar.
