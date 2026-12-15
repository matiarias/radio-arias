# Radio Arias

**A esta hora, en otra ciudad.**

Horizonte permite explorar más de 71.000 localidades de América desde Gran San Juan y consultar candidatas FM en Radio Browser. Diez destinos también tienen una selección de muestra con favoritos. Al cambiar de ciudad se conserva la selección del reproductor. Esta primera entrega es una **demostración sin audio**. Las frecuencias son ilustrativas.

![Horizonte en Gran San Juan](docs/horizonte.png)

[Vista móvil](docs/movil.png) · [Créditos fotográficos](CREDITS.md) · [CI](https://github.com/matiarias/radio-arias/actions/workflows/ci.yml)

## Desarrollo

Usá Node 24 y npm. Desde un clon limpio ejecutá lo siguiente.

```sh
npm ci
npm run dev
```

Abrí [localhost:3000](http://localhost:3000). No se requieren claves. El mapa requiere WebGL y conectividad con OpenFreeMap y Mapzen. La lista de ciudades también funciona sin cartografía. Al abrir el mapa el navegador solicita el estilo y las teselas a esos servicios externos. Las fotos y Manrope se sirven localmente. Las preferencias de esta demo quedan en localStorage bajo `radio-arias.horizonte.v1`. Borrá los datos del sitio para restablecerlas.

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

Next.js App Router y React con TypeScript estricto, Tailwind CSS y Motion. El componente de servidor entrega un catálogo de muestra tipado. El reducer distingue ciudad explorada y estación elegida. Solo se guardan identificadores, favoritas y luz ambiente. El estado de reproducción siempre vuelve en pausa.

El mapa se carga a pedido. Usa coordenadas regionales, zoom máximo 10 y relieve sin edificios ni calles. Durante la instalación se copia el worker de MapLibre desde la dependencia fijada. No se necesita PostgreSQL.

Las siguientes etapas incluyen agrupación de destinos en el mapa, integración de señales autorizadas y localización en inglés y portugués.

## Licencias

Código bajo [MIT](LICENSE). Fotografías, fuente y cartografía tienen [licencias propias](CREDITS.md).

## Índice de América

Buscar y Ver todas consultan GET /api/locations con q, country (ISO), offset y limit (1–50). El índice se sirve desde archivos por país. Para actualizarlo con red y tar compatible con ZIP, ejecutar npm run geo:refresh. El comando lee GeoNames cities500, Georef y Census 2025. La deduplicación por nombre normalizado y proximidad es aproximada. La selección adicional se conserva bajo arias.location. Ver CREDITS.md.

## Directorio FM

La selección de muestra mantiene los controles simulados. Debajo, Radio Browser muestra metadatos actuales separados de las muestras. El navegador nunca recibe una URL de reproducción de estas rutas. La proximidad y los nombres son indicios, no prueban que una emisora sea local. Se puede ampliar la consulta a una región. La ubicación de las radios no siempre está disponible.

- GET /api/stations?city=g3837213 acepta scope=region para ampliar la búsqueda. Usar el valor next como offset de la página siguiente. Se fusionan y deduplican por UUID las consultas de cada lote.
- GET /api/stations/{uuid} consulta una ficha FM por su identificador.
- GET /api/search?q=WNYC combina lugares y emisoras. El país ISO es opcional. Las búsquedas se demoran 300 ms y se cancelan al cambiar de texto.
- Revalidación de metadatos en 15 minutos, hasta 8 segundos por intento con una segunda consulta al grupo DNS del proveedor. Puede resolver al mismo servidor. El directorio puede devolver resultados parciales. Una caída no impide navegar las ciudades.

Los códigos HTTP 400, 404 y 503 indican consulta inválida, ficha ausente y proveedor inaccesible. Sincronizar el índice solo mediante el comando documentado. No almacenar señales ni credenciales.
