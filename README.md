# Rack Ingeniería — Diseñador de racks 2D/3D

Aplicación web para dibujo y diseño 2D/3D de sistemas de almacenamiento:
racks selectivos, drive-in, push-back, pallet shuttle y cantilever.

## Stack previsto

- **Frontend:** React + TypeScript + Vite
- **Vista 3D:** Three.js + React Three Fiber (mesh instancing)
- **Vista 2D (planta):** Konva.js / react-konva (arrastre y snapping a rejilla)
- **Modelo de datos:** JSON / TypeScript paramétrico

## Tipos de rack

| Tipo | Acceso | Profundidad |
| --- | --- | --- |
| Selectivo | 100 % | 1 palet |
| Drive-in | LIFO/FIFO | 2–10 palets |
| Push-back | LIFO | 2–6 palets |
| Pallet shuttle | LIFO/FIFO | Canales profundos |
| Cantilever | 100 % | Brazos de 12–72" |

## Desarrollo

```bash
npm install
npm run dev
```
