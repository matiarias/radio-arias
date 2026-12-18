# Radio Atlas

**Español** · [English](README.en.md)

**A esta hora, en otra ciudad.** Explorá más de 71.000 localidades de América desde Gran San Juan, Argentina. Tocá una FM para escucharla en Onda. Podés recorrer otras ciudades sin interrumpir la escucha.

![Horizonte · Gran San Juan](docs/horizonte.png)

Elegí **ES** o **EN** junto a Mi ubicación en la barra superior. La primera visita abre español. El selector conserva la reproducción y guarda la preferencia en la cookie `arias.lang` durante un año si el navegador lo permite. También podés abrir directamente `/es` o `/en`.

La marca de verificación identifica la FM elegida. Al pasar el puntero o enfocar otra emisora con el teclado, la antena cambia a Play.

En **Privacidad**, al pie de la página, podés consultar qué guarda el navegador, cómo se usa tu ubicación y qué servicios reciben datos.

## Cómo explorar

- **Buscar** propone diez ciudades de distintos países y territorios con fichas FM. Al reabrir evita las diez anteriores si hay suficientes destinos. Escribí para buscar localidades y radios. **Más resultados** agrega hasta 20 localidades sin mover la vista. Si falla, podés reintentar esa página.
- **Mapa** destaca ocho destinos que rotan entre los 24 mejor clasificados por cantidad de fichas FM, con un candidato por país o territorio. Acercate con las luces agrupadas o usá **Filtrar luces** incluso sin WebGL. Las luces estiman cobertura del catálogo. La disponibilidad real depende de la emisora.
- **Mi ubicación** permite elegir la primera ciudad del recorrido. **Renovar destinos** cambia las otras nueve sin alterar la ciudad en pantalla ni la FM elegida.
- **Ver radios** enfoca el directorio. Si hay pocas opciones, ampliá a la región. El corazón guarda favoritas. Sin selección, Onda abre el selector interno. Al escuchar, anterior y siguiente mantienen la FM actual mientras se conecta la nueva. Si falla, Onda conserva la anterior cuando sigue disponible. Con la radio detenida, las flechas recorren la lista en silencio. Al recargar, pulsá Play para retomar. Si aparece **Sin señal**, reintentá o elegí otra FM.

Si el navegador pausa o bloquea la reproducción, podés volver a iniciarla desde Onda. Al ampliar a la región se conservan las coincidencias locales. El directorio prioriza las fichas con un enlace HTTPS compatible y avisa cuando el catálogo no ofrece uno. La disponibilidad se comprueba al iniciar la escucha.

Al abrir una ciudad, el directorio inicia la consulta de inmediato. Al escribir, espera 300 ms desde la última pulsación. El servidor comparte las consultas idénticas en curso dentro de cada instancia.

Las fichas cercanas muestran la región y el país del catálogo. Cuando falta la región, «Zona de Brooklyn, Estados Unidos», por ejemplo, indica el área explorada. La ubicación exacta de la emisora puede variar.

**Contacto** reúne LinkedIn, GitHub y correo. Para corregir o retirar una ficha, enviá la emisora, localidad y motivo por correo. **Términos de uso** explica el alcance del directorio.

Estudio presenta la dedicatoria a Carlos Alberto Arias en español e inglés y diez fotografías autorizadas. Usá las flechas o deslizá para recorrer el álbum. [Diseño](DESIGN.md).

**Homenaje** abre la dedicatoria desde la fila de enlaces informativos al final de la página. Las tarjetas de destinos con guía permiten abrir el enlace de la ciudad y seguir escuchando al navegar.

## Capturas

| Pantalla                      | Escritorio                               | Móvil                                 |
| ----------------------------- | ---------------------------------------- | ------------------------------------- |
| Homenaje                      | [Escritorio](docs/tribute-es-1150.png)   | [Móvil](docs/tribute-es-390.png)      |
| Homenaje en inglés            | [Escritorio](docs/tribute-en-1150.png)   | [Móvil](docs/tribute-en-390.png)      |
| Radios y destinos             | [Escritorio](docs/cities-es-1150.png)    | [Móvil](docs/cities-es-390.png)       |
| Radios y destinos en inglés   | [Escritorio](docs/cities-en-1150.png)    | [Móvil](docs/cities-en-390.png)       |
| Contacto                      | [Escritorio](docs/contact-es-1150.png)   | [Móvil](docs/contact-es-390.png)      |
| Contacto en inglés            | [Escritorio](docs/contact-en-1150.png)   | [Móvil](docs/contact-en-390.png)      |
| Inicio                        | [Escritorio](docs/horizonte.png)         | [Móvil](docs/movil.png)               |
| Inicio en inglés              | [Escritorio](docs/home-en-1150.png)      | [Móvil](docs/home-en-390.png)         |
| Directorio en inglés          | [Escritorio](docs/directory-en-1150.png) | [Móvil](docs/directory-en-390.png)    |
| Buscar                        | [Escritorio](docs/buscar.png)            | [Móvil](docs/buscar-movil.png)        |
| Más resultados                | [Escritorio](docs/resultados.png)        | [Móvil](docs/resultados-movil.png)    |
| Mi ubicación                  | [Escritorio](docs/ubicacion.png)         | [Móvil](docs/ubicacion-movil.png)     |
| Mapa regional                 | [Escritorio](docs/region.png)            | [Móvil](docs/mapa-movil.png)          |
| Selector de Onda              | [Escritorio](docs/selector-onda.png)     | [Móvil](docs/selector-onda-movil.png) |
| FM seleccionada               | [Escritorio](docs/onda1150.png)          | [Móvil](docs/onda390.png)             |
| Directorio y aviso de bloqueo | [Escritorio](docs/directorio-1150.png)   | [Móvil](docs/directorio-390.png)      |

[Mapa continental](docs/america.png)

## Desarrollo local

Con Node.js 24 y npm, desde un clon limpio ejecutá

```sh
npm ci
npm run dev
```

Abrí [localhost:3000](http://localhost:3000). Para usar [localhost:3218](http://localhost:3218), ejecutá `npm run dev -- --port 3218`. No necesitás claves ni base de datos. Las fotos, la cartografía y las FM requieren conexión externa. Para trabajar con agentes, `npm run skills:install` restaura las cinco guías fijadas en el lockfile.

## Arquitectura y datos

Next.js App Router, React, TypeScript estricto, Tailwind CSS y DM Sans local. Horizonte separa el destino explorado de la emisora elegida. El navegador guarda preferencias y favoritas en localStorage. Borrá los datos del sitio para restablecerlas.

| Consulta GET                             | Resultado                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `/api/locations?q=San&offset=0&limit=20` | Índice geográfico por país. Admite `country` ISO y límites de 1 a 50.                             |
| `/api/search?q=WNYC`                     | Lugares y emisoras por texto.                                                                     |
| `/api/stations?city=g3837213`            | Fichas de Radio Browser por UUID. Usá `scope=region` para ampliar y `next` como próximo `offset`. |
| `/api/stations/{uuid}`                   | Metadatos de la FM.                                                                               |
| `/api/stations/{uuid}/stream`            | Redirección temporal a la señal HTTPS al iniciar la escucha.                                      |
| `/api/coordinates`                       | Centros de localidades para calcular cercanía en el navegador.                                    |
| `/api/photos?id=g5368361`                | Metadatos de una portada remota o `null`.                                                         |

TanStack Query gestiona las consultas JSON del navegador con fetch nativo. El directorio reutiliza durante un minuto cada combinación de ciudad, alcance y página o búsqueda. Las consultas inactivas se eliminan de la memoria a los cinco minutos. Onda resuelve el audio por separado al iniciar la escucha.

### Fotos

Guardamos metadatos de 219 fotos para 120 destinos. En 83 hay varias portadas que rotan al volver durante la sesión. Para otras localidades, Next.js valida nombre y coordenadas en Wikipedia y consulta Wikimedia Commons bajo demanda. El navegador descarga la imagen del proveedor. Si falta una foto adecuada o falla la carga, conserva el fondo gráfico. Unsplash se usa como respaldo editorial mediante `scripts/photo-candidates.mjs` y la variable privada `UNSPLASH_ACCESS_KEY`. Mantené `.env` fuera de Git.

[Investigación](docs/FOTOGRAFIA.md) · [Piloto](docs/piloto-fotos.csv) · [Tanda 1](docs/tanda-fm-01.csv) · [Tanda 2](docs/tanda-fm-02.csv)

### Privacidad y disponibilidad

Con permiso en HTTPS o localhost, el navegador compara una ubicación puntual con centros a menos de 50 km. Las coordenadas personales se procesan en memoria. Solo se consulta al servidor por el identificador del destino. Sin coincidencia se conserva la selección anterior o Gran San Juan. Podés desactivar la detección en Mi ubicación.

MapLibre se carga al abrir el mapa y consulta OpenFreeMap y Mapzen. Las fotos y el audio conectan directamente al navegador con sus proveedores, que reciben su IP. Next.js no graba ni retransmite audio. El formato, la disponibilidad del servidor y HTTPS condicionan la escucha. El nombre o la proximidad de una ficha pueden ser imprecisos.

### Actualizar índices

Ejecutá `npm run geo:refresh` con red y tar compatible con ZIP para importar GeoNames cities500, Georef y Census 2025. Después ejecutá `npm run map:refresh`. El mapa deduplica UUID, descarta coordenadas repetidas 20 veces o más y asigna el centro más cercano del mismo país a menos de 19,9 km. El directorio en vivo también busca por nombre y puede mostrar otras cantidades.

## Indexación y calidad web

Antes de compilar para producción, configurá **SITE_URL** con el origen HTTPS definitivo, sin ruta. Dejala sin definir en desarrollo, CI y previews. Así las páginas llevan noindex, el sitemap queda vacío y no se publica un dominio ficticio. Recompilá al cambiar el dominio. Las solicitudes de ubicación al abrir la portada requieren permiso previo. Para habilitarlo usá Mi ubicación.

Radio Atlas permite escuchar FM en vivo de toda América. El sitemap incluye diez guías de destinos con títulos y descripciones propios. Las tarjetas de las ciudades con guía enlazan a su página. Las dos portadas y las guías de lib/guides.ts tienen versiones ES y EN. Los enlaces /es/radio/new-york y /en/radio/new-york abren el destino aunque haya otra ciudad guardada. Al navegar, Onda mantiene su estado. El directorio en vivo se consulta por separado. Verificá /robots.txt, /sitemap.xml, las URLs canónicas, los enlaces entre idiomas y /share/es antes de solicitar indexación en Search Console. Las tarjetas de Radio Atlas usan Open Graph y Twitter Cards con imágenes de 1200 × 630. [Vista previa en español](docs/atlas-es.png) · [Vista previa en inglés](docs/atlas-en.png).

La CSP conserva los scripts de inicio en línea de Next y las radios HTTPS con redirecciones. El límite concurrente del directorio es por instancia. Configurar límites globales y HSTS al elegir el proveedor. Medir LCP, INP y CLS con tráfico real. Las pruebas de axe no reemplazan una revisión con lector de pantalla.

## Ramas

Usá `feat/`, `fix/`, `refactor/`, `chore/`, `docs/`, `test/` o `ci/` según el cambio. Ejemplo: `git switch -c feat/privacy-and-station-requests`. Después de `npm ci`, Husky valida la creación de ramas locales, el commit y el destino del push. CI comprueba la misma regla. Para renombrar una rama, usá `git branch -m tipo/nombre`.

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

Playwright sirve la compilación en el puerto 3100 o usa `PLAYWRIGHT_BASE_URL`. Las pruebas usan medios controlados. Para desarrollo continuo usá `npm run test:watch`, para formatear `npm run format` y para servir producción `npm start`. Husky ejecuta lint-staged antes del commit.

[CI](https://github.com/matiarias/radio-atlas/actions/workflows/ci.yml) · [Radio Browser](https://docs.radio-browser.info/) · [Continuidad](docs/CONTINUIDAD.md)

## Licencias

La [licencia MIT](LICENSE) cubre el código. Las emisiones pertenecen a sus respectivos titulares. Consultá los [créditos y licencias](CREDITS.md) de fotografías, tipografía, cartografía y datos.
