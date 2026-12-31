# Rack Ingeniería — Diseñador de racks 2D/3D

Aplicación web para dibujo y diseño 2D/3D de sistemas de almacenamiento:
racks selectivos, drive-in, push-back, pallet shuttle y cantilever.

## Stack

- **Frontend:** React + TypeScript + Vite
- **Vista 3D:** Three.js + React Three Fiber (mesh instancing)
- **Vista 2D (planta):** Konva.js / react-konva (arrastre y snapping a rejilla de 500 mm)
- **Modelo de datos:** JSON / TypeScript paramétrico

## Tipos de rack

| Tipo | Acceso | Profundidad |
| --- | --- | --- |
| Selectivo | 100 % | 1 palet |
| Drive-in | LIFO/FIFO | 2–10 palets |
| Push-back | LIFO | 2–6 palets |
| Pallet shuttle | LIFO/FIFO | Canales profundos |
| Cantilever | 100 % | Brazos de 12–72" |

## Uso

```bash
npm install
npm run dev
```

1. Agrega racks desde el catálogo lateral.
2. En la **Planta 2D** arrastra los racks; se ajustan a la rejilla de 500 mm.
3. Cambia a **Vista 3D** para orbitar e inspeccionar la geometría paramétrica.
4. Edita parámetros (niveles, bahías, dimensiones, palets en profundidad) en el
   panel de propiedades; ambas vistas se sincronizan.
5. **Exportar/Importar JSON** para guardar y cargar layouts.

## Estructura

- `src/types.ts` — modelo de datos paramétrico
- `src/catalog.ts` — catálogo de tipos de rack y parámetros por defecto
- `src/geometry.ts` — generación de geometría 3D y huellas 2D por tipo de rack
- `src/io.ts` — importación/exportación JSON
- `src/components/` — módulos 2D, 3D y paneles UI

## Scripts

```bash
npm run dev        # servidor de desarrollo
npm run build      # typecheck + build de producción
npm run typecheck  # solo TypeScript
```

## CI y despliegue

- `.github/workflows/ci.yml`: `npm ci`, typecheck y build en pushes y pull requests.
- `.github/workflows/pages.yml`: despliegue en GitHub Pages (GitHub Actions) con
  push a `main` y dispatch manual. El entorno `github-pages` solo permite
  despliegues desde `main` (reglas de protección de entorno).
