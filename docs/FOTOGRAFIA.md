# Descubrimiento de fotografía urbana

## Piloto de 100 ciudades

El catálogo incluye 168 fotos remotas para 96 ciudades. Hay 62 ciudades con más de una portada. El lote incorpora paisajes urbanos, calles, plazas y edificios reconocibles. En Montevideo se eligió un atardecer en Pocitos, en Monterrey el Cerro de la Silla y en Chicago el perfil costero. Môle-Saint-Nicolas cuenta con una fotografía histórica de André Salles de 1888. Half Way Pond, Bisee, La Julia y Ayutuxtepeque conservan el fondo gráfico.

[Resultados por ciudad](piloto-fotos.csv) · [Catálogo con atribuciones](../data/photos.json)

## Tanda FM 01

Se evaluaron las primeras doce localidades sin portada ordenadas por cantidad de fichas FM en el [mapa de cobertura](../public/coverage.json). Los valores pertenecen al mapa del 15 de diciembre de 2026 y representan fichas candidatas. La tanda agrega 26 fotos remotas y deja el catálogo en 108 localidades con portada y 194 fotos.

[Resultados de la tanda por localidad](tanda-fm-01.csv)

## Tanda FM 02

Las doce siguientes localidades sin portada, ordenadas por fichas FM del mapa, sumaron 25 fotos de Commons. El catálogo fijo queda en **120 localidades y 219 fotos**. Monclova usa la vista de la parroquia del centro y Ensenada alterna el puerto, el Centro Cultural y su costa. [Resultados de la tanda](tanda-fm-02.csv)

## Cobertura bajo demanda

Al elegir una ciudad sin foto editorial, el navegador pide los metadatos a /api/photos?id=ID. Next.js toma el nombre y las coordenadas del índice de localidades. Busca un artículo de la ciudad en Wikipedia por proximidad y, cuando hace falta, por título. Valida coincidencia del nombre y cercanía de las coordenadas antes de revisar la foto del artículo. Si la portada del artículo es un mapa, escudo o collage, busca una alternativa de paisaje o arquitectura que nombre la localidad.

El servidor consulta imageinfo de Wikimedia Commons para verificar la licencia, autoría, formato, encuadre y dos tamaños de la fotografía. La respuesta incluye solo metadatos. El navegador descarga la imagen directamente desde Wikimedia. La portada fija y las sugerencias con foto editorial se muestran mediante el catálogo. Los resultados válidos se guardan siete días en la caché compartida y las consultas sin coincidencia se cachean por un día. Un fallo temporal del proveedor mantiene el fondo y permite reintentar en otra visita. La consulta se inicia con la ciudad activa y queda fuera de la carga inicial cuando la portada ya está en el catálogo. [Geosearch](https://www.mediawiki.org/wiki/API:Geosearch) · [PageImages](https://www.mediawiki.org/wiki/Extension:PageImages) · [Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo)

Unsplash sigue siendo una fuente editorial de respaldo. Las visitas a ciudades no llaman a su API. El flujo continental funciona durante la revisión de acceso a producción de Unsplash.

## Proveedores y entrega

- **Wikimedia Commons** es la fuente principal. La consulta por coordenadas y las páginas de las ciudades sirven para localizar candidatas. Se comprueban el lugar, el encuadre y la licencia de la ficha antes de publicar. Se guardan las URL de dos tamaños, autor, título, licencia y enlace al archivo. [Geosearch](https://www.mediawiki.org/wiki/API:Geosearch) · [Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo) · [Reutilización de Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)
- **Unsplash** queda como respaldo editorial. Su API admite 50 consultas por hora en demo y 1.000 por hora con aprobación de producción. Las fotos obtenidas mediante la API se muestran desde las URL del proveedor, con atribución y seguimiento al aprobar una incorporación. La aplicación pública requiere aprobación de producción y una clave de acceso para el script editorial. [Límites de la API](https://unsplash.com/documentation#rate-limiting) · [Pautas de la API](https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines)
- **Openverse** sirvió para descubrir imágenes con licencias abiertas. La búsqueda indexa varios catálogos, entre ellos Flickr y Wikimedia, y requiere revisar la ubicación y el origen de cada resultado. **Pixabay** admite 100 consultas por minuto de forma predeterminada y exige caché de 24 horas. Su política sobre hotlink y descarga masiva limita su uso en este modelo. [Openverse](https://api.openverse.org/v1/) · [Pixabay](https://pixabay.com/api/docs/)

El navegador solicita la portada visible directamente al proveedor. Las tarjetas usan miniaturas con carga diferida y la portada tiene prioridad alta. Las búsquedas se ejecutan durante la selección editorial. El fondo gráfico aparece desde el primer render y queda visible si falta foto o si la solicitud falla. Visitar otra vez una ciudad avanza su galería en memoria. Renovar destinos conserva la portada actual.

Para un catálogo continental, publicar los metadatos por país o por ciudad y resolverlos fuera del JavaScript inicial. Entregar con la página los metadatos de la portada inicial y las tarjetas visibles. Pedir la ficha de otras localidades al elegirlas. El piloto mide la entrega remota sin requerir un bucket de fotografías.

## Consultas editoriales

Ejecutar desde la raíz del proyecto.

```sh
node scripts/photo-candidates.mjs commons -31.53726 -68.52568
node --env-file=.env scripts/photo-candidates.mjs unsplash Montréal Canada skyline
node --env-file=.env scripts/photo-candidates.mjs approve-unsplash ID
```

Las búsquedas devuelven JSON para revisión. El último comando devuelve una ficha lista para incorporar al catálogo tras registrar la selección con Unsplash. Guardar las credenciales en el archivo local .env, ignorado por Git. La búsqueda editorial usa UNSPLASH_ACCESS_KEY. UNSPLASH_SECRET_KEY queda reservado para OAuth si en el futuro hiciera falta. Los comandos consultan metadatos y no descargan archivos de imagen.

## Muestra del 16 de diciembre de 2026

Se pidieron hasta 24 archivos de Commons en un radio de 5 km por ciudad. Se contaron candidatas JPEG, PNG o WebP horizontales de al menos 1.400 px de ancho, proporción mínima de 1,25 y etiqueta de licencia. También se buscó la imagen libre del artículo correspondiente en Wikipedia en inglés y hasta ocho resultados de Openverse excluyendo Commons. Los números de Openverse son resultados de búsqueda, sin revisión visual ni geográfica sistemática.

| Localidad               | Commons | Imagen de Wikipedia | Openverse |
| ----------------------- | ------: | :-----------------: | --------: |
| Los Ángeles, California |      14 |         Sí          |         8 |
| Gran San Juan           |      21 |         Sí          |         8 |
| San José de Jáchal      |       2 |          —          |         0 |
| Chivilcoy               |       7 |         Sí          |         5 |
| Potosí                  |      16 |         Sí          |         8 |
| Cafayate                |      14 |         Sí          |         8 |
| Gaspé                   |      16 |         Sí          |         8 |
| Cockburn Town           |      17 |         Sí          |         8 |

La primera consulta sirve para descubrir candidatas. El número de fotos aptas para portada se decide tras comprobar ubicación, legibilidad del encuadre, contenido y licencia. Openverse aportó, por ejemplo, una vista del centro de Los Ángeles desde Dodger Stadium. Para San Juan devolvió sobre todo paisajes de Barreal y Ullum, que no corresponden a la ciudad. Commons encontró candidatas incluso en Jáchal, donde la búsqueda de apoyo no devolvió resultados. [Foto de Hollywood](<https://commons.wikimedia.org/wiki/File:Hollywood_sign_(8485145044).jpg>) · [San Juan desde el centro](<https://commons.wikimedia.org/wiki/File:San_Juan_ciudad_oasis_Argentina_(EagLau--2008).jpg>) · [Vista de Los Ángeles desde Dodger Stadium](https://www.flickr.com/photos/75683070%40N00/2483474988)

## Solicitud de producción de Unsplash

**Nombre de la aplicación** · Radio Atlas

> Radio Atlas is an Americas-focused radio explorer. Listeners tune in to local FM stations and discover cities through a rotating set of geographically verified photos. Unsplash is an editorial fallback for selected city covers. Radio Atlas loads each Unsplash photo directly from its returned URL and credits the photographer next to the cover.

- El límite observado de esta aplicación es de 50 consultas por hora. El plan de producción eleva el límite a 1.000 por hora previa aprobación. El navegador muestra fotos con las URL devueltas en photo.urls; el tráfico de imágenes se sirve desde images.unsplash.com y queda fuera de la cuota JSON. [Límites oficiales](https://unsplash.com/documentation#rate-limiting)
- La selección editorial ejecuta una vez el GET autorizado a links.download_location, conservando sus parámetros. Buscar, ver o volver a una portada ya elegida cuenta como visualización y el navegador carga la URL de la foto. [Seguimiento de descargas](https://help.unsplash.com/en/articles/2511258-guideline-triggering-a-download)
- La portada de Acapulco acredita a William Ken Ohara Stewart con enlace al perfil y un enlace a Unsplash. Ambos incluyen los parámetros UTM de Radio Atlas. El sitio conserva su nombre, identidad de radio y controles propios. El acceso y la reproducción de Onda funcionan sin una cuenta de Unsplash. [Guía de la API](https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines)
- Adjuntar una captura de la portada visible con la línea de crédito. El video sirve para mostrar navegación y repetición si el formulario lo admite. En la vista local, abrir Buscar y elegir Acapulco de Juárez tres veces para llegar a la foto de Unsplash. La evidencia corresponde al campo de atribución; la aprobación depende de la revisión completa.

[Captura de escritorio](unsplash-acapulco.png) · [Captura móvil](unsplash-acapulco-movil.png)
