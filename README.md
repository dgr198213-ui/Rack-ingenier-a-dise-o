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

1. Agrega racks desde el catálogo lateral; se colocan automáticamente sin solaparse.
2. En la **Planta 2D** arrastra los racks; snapping a rejilla de 500 mm y a bordes/
   centros de otros racks. Cada rack muestra sus cotas (ancho × profundidad).
3. Modos de vista: **Planta 2D**, **Vista 3D** o **Split 2D/3D** sincronizados.
4. En 3D alterna modos **Sólido**, **Sombreado** y **Alámbrico**, y exporta a **GLTF**.
5. Edita parámetros, **rota 90°** u **oculta** racks desde el panel de propiedades
   y la lista lateral; ambas vistas se sincronizan.
6. La **barra de estado** valida pasillos según el montacargas (contrabalanceado,
   reach, VNA) y la altura de nave con holgura, y estima la capacidad en palets.
7. El layout es **responsive**: en pantallas pequeñas los paneles se abren como
   cajones desde los botones del header.
8. **Importar/exportar DXF**: plano 2D con huellas de racks y geometría de
   referencia importada (líneas, polilíneas y círculos), visible en la planta.
9. **Exportar STL** (binario) además de GLTF desde la vista 3D.
10. **Verificación estructural simplificada** por rack con catálogo de perfiles
    IPE (acero S275): tensión, flecha y utilización; se integra en las alertas.
    No sustituye un FEA validado.
11. **Exportar posiciones de palet para WMS** en JSON y CSV, con coordenadas
    mundiales según rotación de cada rack.
12. **Herramienta Medir** en planta 2D (dos clics, distancia en mm) y **presets
    de cámara** (Iso, Planta, Frontal, Lateral) con restricción de órbita sobre
    el suelo.
13. **Exportar/Importar JSON** del proyecto (racks + referencias), compatible con
    layouts previos.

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
