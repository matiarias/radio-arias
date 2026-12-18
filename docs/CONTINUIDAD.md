# Radio Atlas · Continuidad del proyecto

## Para comenzar el próximo chat

Abrí el checkout de Radio Atlas en la rama feat/memorial. Leé AGENTS.md y ambos README. Comprobá el directorio con git rev-parse --show-toplevel y revisá git status -sb, git log -1 y git diff antes de editar. Al redactar esta guía, main y la base local coinciden en 708bbe6 (PR #9 integrado manualmente, CI verde). Hay trabajo local pendiente de revisión, incluido components/memorial-entry.tsx y capturas. Conservarlo al sincronizar.

**Objetivo inmediato.** Matias va a reunir fotos y videos de su papá, incluido un fragmento de radio en vivo en el que se lo ve y se escucha su voz. Retomar desde la revisión de Estudio y la dedicatoria. Radio Atlas es el nombre definitivo. La identidad elegida es Lejanía · Vuelta al mundo. El proyecto es personal, gratuito y sin fines de lucro.

**Decisiones aprobadas.** Horizonte usa DM Sans, pervinca y fotografía. Onda mantiene la FM al navegar y cambiar de idioma. Luz ambiente se retiró. La entrada elegida es la opción A, micrófono cálido #EACAA2 con Homenaje en cursiva al inicio de los enlaces informativos, también en móvil. Ver [escritorio](tribute-es-1150.png) y [móvil](tribute-es-390.png). Contacto usa Matias sin tilde, Software Engineer y la frase Espero que al sintonizar. Mantener solo LinkedIn, GitHub y correo.

**Estudio aprobado.** Publicación autorizada de la dedicatoria bilingüe de data/memorial.json y las diez copias de public/memorial. Mantener privados los originales y demás archivos en assets/memorial.

**Mapa técnico.** components/horizon.tsx integra las ciudades, los paneles y el reproductor. components/memorial-entry.tsx contiene el botón, app/geography.css su estilo y lib/messages.ts las traducciones. components/contact.tsx contiene el texto personal. components/onda-player.tsx y lib/tuner.ts manejan el audio. TanStack Query y fetch gestionan las consultas. Las guías de lib/guides.ts siguen en /[lang]/radio/[slug] y el sitemap público. Las tarjetas rotativas enlazan a las guías cuando corresponde. Se retiró el desplegable fijo de seis ciudades.

**Verificación y entrega.** Node 24, npm ci para un clon limpio y npm run skills:install para restaurar las cinco guías. Usar npm run dev -- --port 3218 si el servidor está apagado. Revisar /es y /en, teclado, Escape, foco, texto largo, volumen y FM activa. Ejecutar los controles del README sobre el build de producción. Mostrar resultados y capturas antes de hacer commit. Esperar instrucciones para push, PR, merge y despliegue. Mantener la convención feat/, fix/, chore/ y demás prefijos definidos en README.

## Plan vigente

- **3A · Privacidad.** Información sobre almacenamiento, ubicación y proveedores en ES y EN. Los [datos de contacto](contact-es-390.png) incluyen LinkedIn, GitHub y correo. Las solicitudes se atienden por correo sin formulario. Verificar nombre, localidad, fuente y motivo antes de decidir sobre la ficha local. Si el error proviene de Radio Browser, distinguir la corrección en origen del cambio local y comunicar el resultado. El portfolio queda pendiente. La documentación es informativa y no constituye una evaluación jurídica.
- **3B · Calidad.** Diez guías por idioma, metadatos, sitemap, robots, imágenes sociales, pruebas de accesibilidad y políticas HTTP en feat/seo-and-web-quality. El PR #8 se integró en 84c0a74. Las vistas previas permanecen fuera del índice. En 3C configurar SITE_URL antes del build público y validar Search Console, límites del proveedor y métricas reales.
- **4 · Identidad y homenaje.** El PR #9 se integró en 708bbe6. Estudio implementado para revisión local. La identidad de Radio Atlas está aprobada. La dedicatoria está aprobada.
- **3C · Despliegue final.** Despliegue autorizado en Vercel Hobby desde main. Configurar SITE_URL de producción y validar la URL pública.
- **5 · Opcional.** Mantener la cobertura en América durante el lanzamiento. Evaluar la expansión geográfica en una iteración futura, después de observar el funcionamiento y la adopción durante los primeros días en producción. Considerar también directorio propio, galerías e idiomas según uso.

## Archivo histórico de las fases anteriores

Ante diferencias con decisiones antiguas, usar el plan vigente de arriba.

La fase de fotografía se cierra con 120 galerías, 83 con varias portadas, búsqueda bajo demanda y fondo gráfico. [Buscar](buscar.png) renueva diez sugerencias y [Más resultados](resultados.png) conserva la posición. [Mapa](region.png) rota ocho destacados entre 24 líderes por fichas FM. [Mi ubicación](ubicacion.png) comparte alineación y radio de botón con el resto de Horizonte. Consultar [README](../README.md) o su [versión inglesa](../README.en.md) para uso, pruebas y capturas móviles.

1. Fase 1 validada localmente con 24 pruebas unitarias y 66 E2E. Ver el [directorio en escritorio](directorio-1150.png) y [en móvil](directorio-390.png). Fase 2 validada con 25 pruebas unitarias y 75 E2E en Chromium, Firefox y WebKit.
2. El canal de contacto y el proceso de corrección se detallan en 3A.
3. Evaluar la interfaz en portugués y las mejoras de cobertura según uso. La documentación bilingüe ya está disponible.
4. Reservar la memoria familiar para una etapa con autorización expresa. Biblioteca propia, altas voluntarias y aplicaciones móviles quedan como opciones futuras.

## Onda · Cambio de emisora

El PR #6 se integró en main con 525e4ea. En feat/continuous-tuning, tocar una ficha del directorio, Buscar, Favoritas o el selector inicia la reproducción. El corazón solo guarda o quita la favorita. Con Onda detenido, las flechas cambian la selección en silencio.

Durante un cambio, lib/tuner.ts conserva la emisora activa y prepara una sola candidata silenciada hasta playing. Una solicitud posterior sustituye la candidata. Si el cambio falla, se restaura la selección anterior cuando sigue disponible. Detener libera ambas fuentes. Al recargar se requiere Play. Los apartados siguientes describen etapas anteriores.

## Fase 2 · Español e inglés

La fase 1 se integró en main con 77b3b3e. La rama feat/internationalization usa rutas estáticas /es y /en con español por defecto. El selector ES / EN está junto a Mi ubicación en la barra superior. En móvil la ubicación conserva su icono y nombre accesible. Cambiar de idioma mantiene Onda montado.

En inglés, las fichas, las favoritas y el mapa traducen el país y conservan los nombres propios de emisoras y localidades. El filtro del mapa acepta países en español e inglés. La fecha de cobertura se presenta en UTC para mantener el día del índice. Ver [inicio](home-en-1150.png) y [directorio móvil](directory-en-390.png).

## Estabilidad de Onda y directorio

Onda espera hasta 28 segundos por intento inicial para dar margen a ambas réplicas del catálogo y al arranque del audio. Una espera durante la escucha tiene un límite de 12 segundos. El reintento automático sigue limitado a uno. Si el navegador pausa o bloquea el audio, Onda libera la fuente y ofrece reintentar manualmente.

El catálogo aplica el mismo criterio HTTPS que el resolver para ordenar y etiquetar fichas. Conserva las fichas, la selección y el intento manual aunque falte un enlace compatible en los metadatos del catálogo. Ampliar a la región agrega coincidencias provinciales y conserva las locales, con deduplicación por UUID.

### Consultas y ubicación de las fichas

TanStack Query mantiene en memoria las respuestas JSON del cliente con fetch nativo. El directorio separa ciudad, alcance, página y texto. Las respuestas parciales quedan vencidas inmediatamente. El índice de localidades usa paginación acumulativa. Las coordenadas personales se comparan en el navegador y quedan fuera de las claves.

La Mega 97.9 de Brooklyn corresponde a [WSKQ de Nueva York](https://lamega.lamusica.com/sbs-public-notice) según el enlace de la ficha estadounidense. Las coincidencias por cercanía indican región y país cuando están disponibles o la zona consultada cuando falta la región. Se probó el cambio de ciudad con una respuesta regional demorada.

### Rendimiento y validación local

Las consultas de ciudad se programan sin demora adicional. Buscar conserva 300 ms de espera al escribir. Cada instancia comparte solicitudes idénticas pendientes hasta que finalizan o fallan. Next.js conserva la revalidación de 900 segundos. El resolver sigue enviando una redirección sin caché al navegador.

En el build local, Chromium completó 20 inicios por ancho con el WAV silencioso. A 1150 px, la mediana hasta playing fue de 29,5 ms y el p95 de 34,9 ms. A 390 px fueron 26,75 y 33,9 ms. Se liberaron las 40 fuentes. En Gran San Juan se conservaron seis fichas locales y nueve al ampliar, con cuatro y siete redirecciones HTTPS respectivamente. Estas comprobaciones llegan hasta la redirección para las señales externas. Falta medir escucha prolongada con fuentes autorizadas y dispositivos físicos.

## Iteración de cobertura y fotografía

Desde main se abrió feat/city-photo-discovery. El piloto y dos tandas ordenadas por fichas FM dejaron 219 fotos remotas para 120 localidades. El resto del índice consulta /api/photos al elegir la ciudad. Next.js valida título y coordenadas en Wikipedia y obtiene las URLs y los créditos de Wikimedia Commons. Si falla la validación o la descarga, se muestra el fondo gráfico. Unsplash queda como respaldo editorial, con acceso de producción solicitado. [Informe de fotografía](FOTOGRAFIA.md) · [Piloto](piloto-fotos.csv) · [Tanda 01](tanda-fm-01.csv) · [Tanda 02](tanda-fm-02.csv)

Se retiró NOAA de Onda, Buscar y créditos. Las preferencias guardadas de FM se mantienen y las antiguas señales de NOAA quedan fuera al restaurarlas. El carrusel fija como primera la ciudad detectada con permiso, parte de Gran San Juan en su ausencia y renueva las otras nueve sin cambiar la selección. Lo que sigue conserva la historia de la capa 7.

## Integración de FM por UUID

Onda solicita la señal de Radio Browser al pulsar Play y mantiene la selección, el volumen, el inicio manual y el diseño Horizonte. La ruta de escucha valida la ficha FM y redirige a la dirección HTTPS resuelta. El audio viaja directamente al navegador. El catálogo y las preferencias siguen guardando metadatos. El registro fijo conserva FM Activa de Chivilcoy como única alta manual. La disponibilidad depende de la emisora y de los formatos que admite el navegador. El resto del documento registra el corte anterior de la capa 7.

### Prueba real del 16 de diciembre de 2026

- En Chromium, Onda llegó a **En vivo** y avanzó el tiempo de reproducción en Light FM 97.3, Radio Activa San Juan FM 88.7, FM Horizonte 103.7 y Líder 104.3. En una tanda, el primer evento playing llegó entre 2,5 y 6,3 segundos. FM Horizonte se eligió desde **Ampliar a la región**.
- Light FM 97.3 también avanzó en Firefox y WebKit. Restaurar su selección no creó audio. Play inició la conexión y Detener quitó la fuente. Capturas actualizadas de [escritorio](onda1150.png), [móvil](onda390.png) y del [selector sin emisora](selector-onda.png).
- En Chromium la URL publicada para Radio Santa Lucía 99.7 FM redirigió a una página del servidor de radio y Onda mostró **Sin señal**. El catálogo también incluye fuentes solo HTTP, que quedan fuera de la conexión directa HTTPS. La ficha de FM Actitud 91.7 apunta a Hotmix Radio Dance y queda pendiente confirmar que corresponda a la emisora.
- La verificación mide el estado de Onda y el avance del medio. En Chromium, además, se registraron bytes de audio decodificados. Son observaciones puntuales del catálogo y del navegador.

### Corte de cobertura de América y ajuste del pie

- El 16 de diciembre de 2026 se examinaron 69.087 fichas de Radio Browser. En los 56 países y territorios del índice, 9.751 UUID tenían indicios de FM. Había 7.954 candidatas HTTPS en 46 países y territorios, 7.947 con el último chequeo del proveedor aprobado. Otras 1.790 publicaban una URL resuelta HTTP. El mapa de luces del 15 de diciembre incluye 38 códigos con suficientes datos geográficos. Son conteos de metadatos, no una garantía de escucha ni una medición de todas las señales.
- La muestra de Chromium reprodujo una ficha de Argentina, Brasil, Canadá, Colombia, Estados Unidos, Jamaica, México, Panamá, Puerto Rico y Uruguay. La prueba midió el avance y bytes de audio decodificados, y verificó que Detener liberara la fuente. El nombre y la ubicación conservan su texto completo y se muestran con elipsis cuando falta espacio. En escritorio se midió el mismo centro vertical para la ficha, los tres controles de Onda, el mezclador y Luz ambiente. El estado conserva 7 px de separación sobre Play.

## Repositorio y entorno

- Repositorio público [matiarias/radio-atlas](https://github.com/matiarias/radio-atlas), licencia MIT para el código. Carpeta real `C:\Users\matta\Documents\ChatGPT\radio-arias`. La carpeta hermana `nuevo-proyecto` contiene prototipos.
- Antes de seguir, revisar `git status -sb`, `git diff --stat` y `git ls-files --others --exclude-standard`. No restaurar archivos ni limpiar el árbol. Hay capturas de Halo históricas que no forman parte del diseño elegido.
- Desarrollo en Windows con Node 24 y npm. Si no está levantado, ejecutar `npm.cmd run dev -- --port 3218` dentro de radio-arias. Usar [localhost](http://localhost:3218/) siempre con el mismo host. 127.0.0.1 y localhost tienen almacenamientos distintos.
- Stack de package.json al revisar, Next.js 16.5.1 App Router, React 19.3.1, TypeScript 6.0.3 estricto, Tailwind 4.3.5, Motion 15.0.2 y MapLibre GL JS 6.22.0. Mantener el repositorio único full stack, sin PostgreSQL, sin cuentas ni servicios de pago en el MVP.
- Referencia de ingeniería My Portfolio. Respetar CI, lint, Prettier, Husky y lockfile. Usar frontend-design, modern-web-guidance, vercel-react-best-practices y web-design-guidelines. Revisar documentación instalada de Next antes de modificar rutas. Actualizar README, AGENTS y capturas afectadas.

## Propósito y experiencia

Proyecto personal, gratuito y sin fines comerciales de Matías Arias. Homenaje a Carlos Alberto «Carlitos» Arias, periodista deportivo de San Juan fallecido en 2021. Trabajó en La Red, Colón y Sarmiento. Cubría fútbol, hockey sobre patines y ciclismo. Reservar el pie para la futura memoria. Las fotos familiares, entrevistas y grabaciones quedan privadas hasta autorización.

La idea es «A esta hora, en otra ciudad». Conocer historias locales por radio, con una ventana visual a la ciudad. Prioridad Gran San Juan sin separar departamentos en la primera versión, después Argentina y toda América, incluidos territorios. Las diez sugerencias son una selección por sesión, no el límite del catálogo.

## Capas y decisiones ya implementadas

1. Base del repositorio, automatización y reglas de contribución.
2. Horizonte, portada fotográfica nocturna y degradado continuo, azul pervinca #9FB9FF, DM Sans local, navegación adaptable y foco accesible.
3. Exploración, selección y favoritos independientes. Ver radios enfoca y desplaza al listado. Luz ambiente, carrusel renovable y ubicación con permiso puntual sin seguimiento. La notificación no desplaza la página.
4. Geografía por ciudad y país, más de 71.000 localidades indexadas, búsqueda y región. Gran San Juan como referencia. No todas las ciudades tienen FM.
5. Radio Browser desde Next.js. Las coincidencias de nombre, región, proximidad, frecuencia o disponibilidad técnica no acreditan permiso de reproducción. Las rutas de directorio no entregan direcciones de audio.
6. Mapa regional MapLibre, etiquetas y luces por cobertura estimada. Sin detalle de edificios. Lista alternativa sin WebGL.
7. Onda, reproductor persistente con inicio manual, volumen 0–100, silencio, favoritos, anterior y siguiente, reconexión limitada, animación decorativa y movimiento reducido. Capa abierta por cobertura y verificación real.

## Archivo histórico anterior a la integración por UUID

Las secciones siguientes registran pruebas y pendientes anteriores. Para retomar el trabajo usar el estado actual al inicio del documento.

### Diagnóstico y corrección de aquella revisión

El reproductor anterior elegía la presentación según la existencia de una fuente en lib/live.ts. Una FM de Radio Browser podía quedar seleccionada y restaurarse al recargar, pero no tener fuente asignada. Al pulsar Play se usaba la ruta de prueba como sustituto. La combinación explicaba la estática y dos apariencias de botón. No se confirmó una causa de caché.

- components/onda-player.tsx sustituye a components/sound-check.tsx. Siempre se muestra el control de ondas. «Escuchar» es el nombre accesible de Play con fuente disponible, no un texto visual permanente.
- Se eliminó app/sound-check/route.ts de la aplicación. e2e/fixture-audio.ts crea WAV silencioso exclusivamente para pruebas. No existe una señal de prueba para usuarios.
- components/horizon.tsx abre «Señales en vivo» cuando no hay fuente. La ficha elegida se identifica como «Solo directorio». No se cambia automáticamente a otra radio. Seleccionar una fuente y después pulsar Play. Cambiar de emisora libera el audio anterior. Explorar otra ciudad conserva la estación seleccionada.
- components/directory.tsx y lib/directory.ts dejan de ofrecer enlaces salientes para escuchar. Las fichas sin fuente conservan búsqueda, selección y favoritos. Los créditos de proveedores siguen siendo informativos.
- lib/live.ts y lib/weather.ts son el registro de fuentes. El navegador conecta directamente con el servidor HTTPS correspondiente al pulsar Play. Sin proxy, grabación ni persistencia del audio. El proveedor recibe la IP del oyente. lib/preferences.ts persiste metadatos de selección y favoritos y valida la restauración. Volumen en arias.volume.
- El reproductor dispone de un reintento ante error o corte y un tiempo de espera de 12 segundos por intento. No hay barra de avance temporal. No hay reproductor Halo activo.

## Fuentes y límites

| Señal          | Ciudad                  | Alcance de la comprobación                                                                                                                                                                                                   |
| -------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FM Activa 90.5 | Chivilcoy, Buenos Aires | La [emisora](https://fmactivachivil.com.ar/) invita a compartir la señal en un reproductor. Cabeceras HTTP 200 y audio MPEG en revisión anterior. E2E con audio sustituido. No se verificó auditivamente la señal argentina. |
| NOAA WXK67     | San Antonio             | Voz meteorológica VHF, no FM comercial                                                                                                                                                                                       |
| NOAA KWO35     | Nueva York              | Voz meteorológica VHF                                                                                                                                                                                                        |
| NOAA KWO39     | Chicago                 | Voz meteorológica VHF                                                                                                                                                                                                        |
| NOAA KHB60     | Seattle                 | Voz meteorológica VHF                                                                                                                                                                                                        |

Los cuatro canales meteorológicos avanzaron en Chromium silenciado en una prueba anterior. [WeatherIndex](https://wxindex.org/api/), [GWES](https://weatherradio.org/). Pueden tener demora y no deben usarse para alertas. FM Activa de Chivilcoy y Radio Activa 88.7 de San Juan son emisoras distintas. No existe integración directa verificada de una FM de San Juan en este corte.

[Radio Browser](https://api.radio-browser.info/) permite usar la API sin presentar el proyecto por correo. [Su formulario](https://www.radio-browser.info/add) distingue los datos del contenido emitido. [World’s Radio](https://www.worldsradio.com/about) describe conexiones directas y una excepción para HTTP. Su [política de retiro](https://www.worldsradio.com/copyright) ilustra su modelo. No se trasladan permisos de otro sitio a Radio Atlas. Mantener MIT. No se contactó a emisoras ni proveedores.

## Prueba manual y evidencias

1. Abrir localhost:3218. Seleccionar una ficha de Gran San Juan, por ejemplo Light FM 97.3, y recargar. Debe seguir visible Onda. Ver [móvil](movil.png) y [escritorio](horizonte.png).
2. Pulsar el control central. Debe aparecer el [selector interno](selector-onda.png) sin abrir otra página, reproducir audio ni cambiar la FM automáticamente.
3. Seleccionar FM Activa 90.5 de Chivilcoy. Comprobar el pie [móvil](onda390.png) o [escritorio](onda1150.png). La selección no solicita medios. Solo el clic posterior inicia la conexión. Probar detener, cambiar ciudad, reconectar y recargar.
4. La ruta eliminada /sound-check devuelve 404 en el servidor de desarrollo. La comprobación de navegador usó un perfil limpio de Playwright en localhost:3218, no la pestaña personal de Matías.
5. Controles reproducibles con npm.cmd run format:check, npm.cmd run typecheck, npm.cmd run lint, npm.cmd test, npm.cmd run build y npm.cmd run test:e2e -- --workers=2 --reporter=list. Playwright usa el build en 3100. Las pruebas no deben depender de audio externo.

### Pendientes históricos

- Prioridad de producto, escuchar FM argentinas dentro de Onda. Investigar señales con permisos públicos aplicables al uso concreto, empezando por San Juan, registrar evidencia y fecha, comprobar HTTPS, tipo de contenido, disponibilidad real y compatibilidad. No confundir una coincidencia de nombre con una identidad confirmada. No hacer altas por URL arbitraria del navegador.
- Evitar afirmar que todas las radios del directorio están integradas. No cerrar la capa 7 por el solo hecho de pasar pruebas con audio local. Medir tiempo hasta el evento playing, errores y cortes con fuentes habilitadas.
- En otra iteración, términos, privacidad, contacto y mecanismo de corrección o retiro. No publicar datos de contacto sin confirmación. Evaluar fotografías para localidades pequeñas, idiomas, biblioteca propia, altas voluntarias y apps móviles más adelante.
- La memoria familiar queda para la fase dedicada. Conservar el enfoque principal de radio.

### Resultado histórico de la revisión

- TypeScript, ESLint, Prettier, build y git diff --check correctos. Pasaron 12 pruebas unitarias y 45 pruebas E2E, 15 por navegador en Chromium, Firefox y WebKit.
- Los primeros intentos detectaron la pérdida del nombre de ciudad sin selección y una incompatibilidad de WebKit con el audio simulado. Se recuperó el texto y se aisló un servidor temporal de WAV silencioso en loopback para las dos pruebas de audio. La última corrida completa pasó sin omitir casos.
- En localhost:3218 se comprobó la restauración de Light FM, el selector interno, la ausencia de solicitudes de medios antes de Play y el 404 del antiguo endpoint. El éxito de E2E acredita el comportamiento del reproductor con el sustituto controlado, no la disponibilidad de todas las FM de Radio Browser.
- No se hicieron commits, push, PR ni merge de esta revisión. Se actualizaron las capturas, README.md y AGENTS.md.
