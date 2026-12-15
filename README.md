# Radio Arias

**A esta hora, en otra ciudad.**

Horizonte permite recorrer diez destinos de América desde Gran San Juan, descubrir sus FM y guardar favoritas. Al cambiar de ciudad se conserva la selección del reproductor. Esta primera entrega es una **demostración sin audio**. Las frecuencias son ilustrativas.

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

Las siguientes etapas incluyen el índice geográfico continental, el adaptador Radio Browser, una integración de señales autorizadas y la localización en inglés y portugués. La muestra actual no representa la cobertura final.

## Licencias

Código bajo [MIT](LICENSE). Fotografías, fuente y cartografía tienen [licencias propias](CREDITS.md).

## Índice de América

Buscar y Ver todas consultan GET /api/locations con q, country (ISO), offset y limit (1–50). El índice se sirve desde archivos por país. Para actualizarlo con red y tar compatible con ZIP, ejecutar npm run geo:refresh. El comando lee GeoNames cities500, Georef y Census 2025. La deduplicación por nombre normalizado y proximidad es aproximada. La selección adicional se conserva bajo arias.location. Ver CREDITS.md.
