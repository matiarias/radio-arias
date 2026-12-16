# Radio Arias

**A esta hora, en otra ciudad.**

Horizonte permite explorar más de 71.000 localidades de América desde Gran San Juan. Seleccioná una FM de Radio Browser y pulsá Play en Onda para escucharla dentro de Radio Arias. Podés guardar favoritas y cambiar de ciudad sin perder la emisora. Si todavía no elegiste una radio, pulsá Onda para abrir el [selector interno](docs/selector-onda.png).

![Horizonte en Gran San Juan](docs/horizonte.png)

[Vista móvil](docs/movil.png) · [Créditos fotográficos](CREDITS.md) · [CI](https://github.com/matiarias/radio-arias/actions/workflows/ci.yml)

## Desarrollo

Usá Node 24 y npm. Desde un clon limpio ejecutá lo siguiente.

```sh
npm ci
npm run dev
```

Abrí [localhost:3000](http://localhost:3000). No se requieren claves. El mapa requiere WebGL y conectividad con OpenFreeMap y Mapzen. La lista de ciudades también funciona sin cartografía. Al abrir el mapa el navegador solicita el estilo y las teselas a esos servicios externos. Las fotos y DM Sans se sirven localmente. Las preferencias de esta demo quedan en localStorage bajo `radio-arias.horizonte.v1`. Borrá los datos del sitio para restablecerlas.

Para trabajar con agentes ejecutá `npm run skills:install` después de instalar dependencias o actualizar el lockfile de skills. Las cuatro guías se restauran por hash. El build funciona sin ese paso.

## Verificación

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npm audit --package-lock-only --include=dev --audit-level=high
```

Usá `npm run format` para formatear, `npm run test:watch` durante el desarrollo y `npm start` para servir la compilación. Playwright arranca el build en el puerto 3100 o usa `PLAYWRIGHT_BASE_URL`. Husky ejecuta lint-staged antes del commit.

## Arquitectura

Next.js App Router y React con TypeScript estricto, Tailwind CSS y Motion. El componente de servidor entrega diez destinos fotográficos. El reducer distingue ciudad explorada y estación elegida. Se guardan UUID, nombre, frecuencia, ubicación, favoritas y luz ambiente. Las muestras antiguas sin UUID real no se migran.

El mapa se carga a pedido. Usa coordenadas regionales, zoom máximo 10 y relieve sin edificios ni calles. Durante la instalación se copia el worker de MapLibre desde la dependencia fijada. No se necesita PostgreSQL.

La localización en inglés y portugués queda para una etapa posterior.

## Licencias

Código bajo [MIT](LICENSE). Fotografías, fuente y cartografía tienen [licencias propias](CREDITS.md).

## Índice de América

Buscar y Ver todas consultan GET /api/locations con q, country (ISO), offset y limit (1–50). El índice se sirve desde archivos por país. Para actualizarlo con red y tar compatible con ZIP, ejecutar npm run geo:refresh. El comando lee GeoNames cities500, Georef y Census 2025. La deduplicación por nombre normalizado y proximidad es aproximada. La selección adicional se conserva bajo arias.location. Ver CREDITS.md.

## Directorio FM

La lista única de FM y los resultados por nombre provienen de Radio Browser. Las búsquedas y fichas entregan metadatos. La ruta de reproducción resuelve la señal por UUID. La proximidad y los nombres son indicios, no prueban que una emisora sea local. Se puede ampliar la consulta a una región. La ubicación de las radios no siempre está disponible.

- GET /api/stations?city=g3837213 acepta scope=region para ampliar la búsqueda. Usar el valor next como offset de la página siguiente. Se fusionan y deduplican por UUID las consultas de cada lote.
- GET /api/stations/{uuid} consulta una ficha FM por su identificador.
- GET /api/stations/{uuid}/stream valida el UUID y la ficha FM, y devuelve una redirección temporal a la URL HTTPS resuelta por Radio Browser. Onda la solicita al pulsar Play. El navegador conecta con el proveedor y este recibe la IP del oyente.
- GET /api/search?q=WNYC combina lugares y emisoras. El país ISO es opcional. Las búsquedas se demoran 300 ms y se cancelan al cambiar de texto.
- Revalidación de metadatos en 15 minutos, hasta 8 segundos por intento con una segunda consulta al grupo DNS del proveedor. Puede resolver al mismo servidor. El directorio puede devolver resultados parciales. Una caída no impide navegar las ciudades.

Los códigos HTTP 400, 404 y 503 indican consulta inválida, ficha ausente y proveedor inaccesible. Sincronizar el índice solo mediante el comando documentado. No almacenar señales ni credenciales.

## Mapa de FM

[Vista regional](docs/region.png) · [Vista continental](docs/america.png) · [Vista móvil](docs/mapa-movil.png)

Cada círculo luminoso representa fichas FM candidatas agrupadas por zoom. Pulsar un grupo acerca la cámara. Elegir una localidad abre su directorio. El buscador de luces permite recorrer el índice de cobertura sin usar el mapa. Los nombres se muestran siempre según el zoom y la disponibilidad cartográfica. El relieve es opcional.

El corte de cobertura se regenera con npm run map:refresh tras actualizar la geografía. Solo publica cantidades por localidad y fecha, sin audios ni URL de señales. Se deduplican UUID, se excluyen coordenadas repetidas 20 veces o más y se usa el centro más próximo del mismo país a menos de 19,9 km. El directorio también busca por nombre y usa datos más recientes, por lo que las cantidades pueden diferir. No representan transmisores exactos, alcance radioeléctrico ni disponibilidad en vivo.

## Ubicación y descubrimiento

Mi ubicación solicita permiso del navegador al entrar (localhost o HTTPS). Usamos una lectura puntual, sin seguimiento. El navegador compara las coordenadas en memoria con el índice público de centros de localidades de /api/coordinates. Las coordenadas del usuario no se envían ni se guardan. La consulta del destino elegido sí comunica su identificador al servidor. Se aproxima por cercanía hasta 50 km, no por límites municipales. Sin permiso o sin coincidencia se mantiene la selección previa o Gran San Juan. Desactivá la opción en Mi ubicación para mantener siempre el destino manual.

El carrusel mezcla fotos locales y localidades con candidatas FM de distintos países. La semilla se guarda en sessionStorage por pestaña. Renovar destinos cambia las sugerencias sin perder la emisora. Los créditos están al pie. El aviso de audio queda en el directorio y en la barra inferior.

[Mapa regional](docs/region.png) · [Preferencias de ubicación](docs/ubicacion.png)

## Mejora pendiente de fotografía

Evaluar una sola fuente de importación, [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), con búsquedas geográficas por lote, validación de la localidad, créditos y licencias individuales. Medir la tasa de fotos válidas para destinos pequeños antes de ampliar. Publicar solo imágenes revisadas mediante el catálogo local y mantener un fondo gráfico cuando no haya una foto adecuada. No consultar varios proveedores durante la visita.

[Google Place Photos](https://developers.google.com/maps/documentation/places/web-service/place-photos) usa una clave y restringe el almacenamiento de nombres de foto. [Street View Static](https://developers.google.com/maps/documentation/streetview/usage-and-billing) requiere facturación. No hay integración activa con Pexels ni Google Maps.

**Ver radios** lleva el foco al listado local. El volumen admite todo el intervalo de 0 a 100, también con Inicio y Fin. El aviso de ubicación aparece sobre la portada sin desplazar los controles.

### Barra de reproducción

Anterior y siguiente recorren circularmente la página visible del directorio local o regional. El corazón comparte el estado de Favoritas. Silenciar conserva el nivel elegido. Con una señal del registro fijo seleccionada, anterior y siguiente recorren ese registro. La selección de una FM no inicia audio. El nombre y la ubicación usan puntos suspensivos si el espacio del pie se agota. El estado de reproducción aparece sobre Play.

### Investigación de Radio Garden

Coincidimos en MapLibre. Su [GitHub](https://github.com/radio-garden) publica un módulo para React Native. No encontramos el cliente web completo ni evidencia de que use Radio Browser. Su [formulario de altas y correcciones](https://radio.garden/settings/submit) y sus [restricciones territoriales](https://radio.garden/settings/uk-statement) son relevantes para el catálogo. La política de privacidad de 2019 describe datos personales y proveedores, sin detallar el transporte de audio.

Para evaluar el arranque, medir desde el clic hasta el primer evento playing, separar conexiones frías y repetidas y comparar mediana, percentil 95 y errores por navegador. No enviar coordenadas ni URL de escucha.

### Radio meteorológica en vivo

Abrí **Buscar → Escuchar ahora · Meteorología**, seleccioná una estación y pulsá **Escuchar**. Cambio de señal y recarga requieren inicio manual. La ubicación en la portada se explora de forma independiente.

| Ciudad      | NOAA Weather Radio | MHz VHF |
| ----------- | ------------------ | ------- |
| San Antonio | WXK67              | 162,550 |
| Nueva York  | KWO35              | 162,550 |
| Chicago     | KWO39              | 162,550 |
| Seattle     | KHB60              | 162,550 |

Voz meteorológica en inglés del [National Weather Service](https://www.weather.gov/DISCLAIMER.PHP). [WeatherIndex](https://wxindex.org/api/) documenta la reproducción en apps de los canales publicados. Verificamos los cuatro identificadores y sus fuentes el 16/12/2026. La conexión de audio va desde el navegador al servidor comunitario de [GWES](https://weatherradio.org/), que recibe la IP al iniciar. Sin respaldo institucional, garantía de disponibilidad ni puntualidad. No usar para alertas de seguridad. Los enlaces pueden cambiar. Revisarlos contra WeatherIndex antes de actualizar la lista fija de lib/weather.ts.

[Selector de señales](docs/weather.png) · [Escucha en móvil](docs/weather-mobile.png)

### FM en vivo y reproductor Onda

[FM Activa 90.5 de Chivilcoy](https://fmactivachivil.com.ar/) publica una invitación a compartir su señal en un reproductor y la dirección HTTPS. Verificación del 16/12/2026. El navegador conecta directamente al servidor de la emisora al pulsar Play. El proveedor recibe la IP del oyente. No hay grabación, almacenamiento ni retransmisión en Next.js. El alcance es la escucha de esa señal íntegra. La licencia MIT del código no cubre emisiones de terceros.

Onda es el único diseño del reproductor en vivo. Las barras son decorativas y respetan la preferencia de movimiento reducido. [Escritorio](docs/onda1150.png) · [Móvil](docs/onda390.png).

Las FM del catálogo se reproducen por conexión directa con el servidor que publica la señal. Radio Browser provee la dirección y Onda controla el inicio, la detención y un reintento automático. La ruta de escucha admite FM de cualquier país o territorio de Radio Browser. El índice y las luces del mapa muestran cobertura estimada. La reproducción depende de la dirección HTTPS, del servidor de la emisora y de los formatos que admite el navegador. Si falla, Onda muestra **Sin señal** y conserva la emisora para reintentar. Consultá la [documentación de Radio Browser](https://docs.radio-browser.info/) y la [continuidad del proyecto](docs/CONTINUIDAD.md).
