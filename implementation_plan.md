# Farm Boundary (Field Selection) Feature — Implementation Plan

## Goal

Allow the user to **define their farm boundary** on the orthomosaic by clicking corner points, forming a closed polygon. Once defined:

- **Only trees inside the polygon** are annotated on the canvas
- **Only trees inside the polygon** appear in the side-panel list, health stats, and tree analysis
- The boundary polygon is drawn on the canvas with a visible, styled overlay
- The user can **clear** or **redraw** the boundary at any time
- No backend changes required — all filtering is purely client-side

---

## User Flow (Mode State Machine)

```
 [ NORMAL ]  ──── "Define Field" button ────►  [ DRAWING ]
                                                    │
                                    Click to add corners (≥3 pts)
                                    Last point snaps-close to first
                                                    │
                                   Click first point again (or "Done")
                                                    ▼
                                              [ ACTIVE ]
                                           (boundary set, trees filtered)
                                                    │
                                       "Clear" or "Redraw" button
                                                    │
                                                    ▼
                                              [ NORMAL ]
                                         (all trees shown again)
```

Three toolbar mode values: `'normal'` | `'drawing'` | `'active'`

---

## Proposed Changes

### 1. `MapViewer` component — `FarmMapAnalysis.jsx`

> **[MODIFY]** [FarmMapAnalysis.jsx](file:///d:/M3%20Projects/Coconut_Leaf_Disease_Detection/frontend/src/pages/FarmMapAnalysis.jsx)

#### New props added to `MapViewer`

| Prop | Type | Description |
|---|---|---|
| `boundaryMode` | `'normal' \| 'drawing' \| 'active'` | Current tool mode |
| `boundaryPoints` | `Array<{x,y}>` | Points in orthomosaic pixel coords |
| `onBoundaryPoint` | `(pt: {x,y}) => void` | Called on each new corner click |
| `onBoundaryClose` | `() => void` | Called when user clicks near first point or presses "Done" |
| `visibleTrees` | `Tree[]` | Already-filtered list — MapViewer only renders these |

#### Canvas draw layer changes

The existing `useEffect` draw loop is extended to also draw:

1. **Boundary polygon fill** — semi-transparent green (`rgba(74,222,128,0.08)`) over the defined area
2. **Boundary polygon stroke** — animated dashed green line (`2px, dash=[8,4]`)
3. **Corner dots** — small filled circles at each vertex, in drawing mode
4. **Ghost edge** — while in drawing mode, a dashed line from the last placed point to the current mouse cursor
5. **Snap ring** — when mouse is within `SNAP_RADIUS` of the first point, highlight it to indicate the polygon will close

```
Draw order (back → front):
  1. orthomosaic image
  2. boundary fill (active/drawing)
  3. boundary stroke + vertices
  4. ghost edge (drawing only)
  5. tree markers (visibleTrees only)
```

#### Mouse event changes

Current: `onMouseDown/Move/Up` handle pan + tree-click

New: when `boundaryMode === 'drawing'`:

- `onMouseMove` → update `hoverPt` ref (used for ghost edge, snap detection) → trigger redraw
- `onMouseUp` (no drag detected) → compute orthomosaic coords → call `onBoundaryPoint(pt)` 
  - If pt is within `SNAP_RADIUS / scale` of `boundaryPoints[0]` AND `boundaryPoints.length ≥ 3` → call `onBoundaryClose()` instead
- Pan (drag) is **disabled** while in drawing mode to prevent accidental pan on click
- Cursor changes to `crosshair` in drawing mode

> [!IMPORTANT]
> `SNAP_RADIUS = 16` screen-pixels (scale-independent). Computed as `SNAP_RADIUS / transform.scale` in image-space.

---

### 2. `FarmMapAnalysis` main component — `FarmMapAnalysis.jsx`

#### New state variables

```js
const [boundaryMode,   setBoundaryMode]   = useState('normal');   // 'normal' | 'drawing' | 'active'
const [boundaryPoints, setBoundaryPoints] = useState([]);          // [{x, y}, …] in image px
```

#### `visibleTrees` derived value

```js
// Point-in-polygon test (Ray-casting algorithm — works for any convex or concave polygon)
function pointInPolygon(px, py, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    if ((yi > py) !== (yj > py) &&
        px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

const visibleTrees = useMemo(() => {
  if (boundaryMode !== 'active' || boundaryPoints.length < 3) return trees;
  return trees.filter(t => pointInPolygon(t.cx_px, t.cy_px, boundaryPoints));
}, [trees, boundaryMode, boundaryPoints]);
```

All derived stats (`healthyCount`, `atRiskCount`, `unanalysedCount`) and the **side panel tree list** are computed from `visibleTrees`, not `trees`.

#### Handlers

```js
const handleBoundaryPoint = (pt) => {
  setBoundaryPoints(prev => [...prev, pt]);
};

const handleBoundaryClose = () => {
  setBoundaryMode('active');
  // boundaryPoints already has all the corners
};

const handleBoundaryRedraw = () => {
  setBoundaryMode('drawing');
  setBoundaryPoints([]);
  setSelectedTree(null);
};

const handleBoundaryClear = () => {
  setBoundaryMode('normal');
  setBoundaryPoints([]);
  setSelectedTree(null);
};
```

#### Keyboard shortcut

`Escape` key while in `drawing` mode → cancel (go back to normal, clear partial points).

```js
useEffect(() => {
  const handler = (e) => {
    if (e.key === 'Escape' && boundaryMode === 'drawing') handleBoundaryClear();
    if (e.key === 'Enter'  && boundaryMode === 'drawing' && boundaryPoints.length >= 3) handleBoundaryClose();
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}, [boundaryMode, boundaryPoints]);
```

---

### 3. Toolbar / Map Status Bar UI

> **[MODIFY]** — Map status bar section (lines 726-747 of `FarmMapAnalysis.jsx`)

New toolbar row added **below** the existing detection count pills, containing:

#### Normal mode
```
[ 🔲 Define Field Boundary ]
```
A subtle outlined button — clicking sets `boundaryMode = 'drawing'`, `boundaryPoints = []`

#### Drawing mode
```
[ ● Drawing boundary — 3 points placed  |  Click to add corners  ·  Click first ● to close  ·  ⏎ Done  ·  Esc Cancel ]
                                                          [ ✓ Done (n pts) ]  [ ✗ Cancel ]
```
An animated info banner (pulsing green dot) shows current point count and usage hints.
"Done" button enabled only when `≥ 3` points placed.

#### Active mode
```
[ 🔲 Field: n trees in boundary  |  [ ↺ Redraw ]  [ ✗ Clear ] ]
```
Shows how many trees are inside the boundary. Two action buttons to redraw or clear.

---

### 4. Side Panel — Stats + Tree List

> **[MODIFY]** — Stats card and tree list in the side panel

#### Stats card

Stats are computed from `visibleTrees`. When `boundaryMode === 'active'`, a badge is appended:

```
Farm Health                           [14 total ↓ 8 in field]
```

#### Tree list (new section below stats)

A scrollable list of `visibleTrees` sorted by disease severity:

```
┌────────────────────────────────┐
│ 🌴 Trees in Field  (8 trees)   │
├────────────────────────────────┤
│ #3   ● Black Beetle Attack  ▶  │
│ #7   ● Yellow Patches       ▶  │
│ #1   ● Healthy              ▶  │
│ …                              │
└────────────────────────────────┘
```

Each row:
- Tree ID badge
- Disease dot + label
- Click → same as clicking marker on map (sets `selectedTree`)
- When `boundaryMode = 'normal'`, the list shows all trees

---

### 5. Utility — `pointInPolygon.js`

> **[NEW]** [pointInPolygon.js](file:///d:/M3%20Projects/Coconut_Leaf_Disease_Detection/frontend/src/utils/pointInPolygon.js)

Extracts the ray-casting algorithm into a standalone utility for testability.

```js
/**
 * Ray-casting point-in-polygon test.
 * @param {number} px  - X coordinate of the test point
 * @param {number} py  - Y coordinate of the test point
 * @param {{x:number,y:number}[]} polygon - Array of polygon vertices
 * @returns {boolean}
 */
export function pointInPolygon(px, py, polygon) { … }
```

---

## Canvas Rendering Detail

### Drawing the boundary polygon

```js
if (boundaryPoints.length >= 1) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(boundaryPoints[0].x, boundaryPoints[0].y);
  for (let i = 1; i < boundaryPoints.length; i++) {
    ctx.lineTo(boundaryPoints[i].x, boundaryPoints[i].y);
  }

  if (boundaryMode === 'active') {
    ctx.closePath();
    // Fill
    ctx.fillStyle = 'rgba(74,222,128,0.10)';
    ctx.fill();
  }

  // Stroke — animated dashes
  const t = (Date.now() / 60) % 24;   // animate dash offset
  ctx.setLineDash([10 / scale, 5 / scale]);
  ctx.lineDashOffset = -t / scale;
  ctx.strokeStyle = boundaryMode === 'active' ? '#22c55e' : '#86efac';
  ctx.lineWidth = 2.5 / scale;
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner dots
  boundaryPoints.forEach((pt, i) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5 / scale, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 && isNearFirst ? '#f0fdf4' : '#22c55e';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5 / scale;
    ctx.fill();
    ctx.stroke();
  });

  // Ghost edge (drawing mode only)
  if (boundaryMode === 'drawing' && hoverPt && boundaryPoints.length >= 1) {
    ctx.beginPath();
    ctx.moveTo(boundaryPoints[boundaryPoints.length - 1].x, boundaryPoints[boundaryPoints.length - 1].y);
    ctx.lineTo(hoverPt.x, hoverPt.y);
    ctx.setLineDash([6 / scale, 4 / scale]);
    ctx.strokeStyle = 'rgba(134,239,172,0.7)';
    ctx.lineWidth = 1.5 / scale;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}
```

> [!NOTE]
> The animated dash offset (`Date.now()`) requires a `requestAnimationFrame` loop in drawing mode. A `useEffect` with `rAF` is added that runs only when `boundaryMode === 'drawing'` to continuously trigger canvas redraws for the ghost-edge animation. This is cancelled when mode changes to `'active'` or `'normal'`.

---

## Affected Files Summary

| File | Change |
|---|---|
| [FarmMapAnalysis.jsx](file:///d:/M3%20Projects/Coconut_Leaf_Disease_Detection/frontend/src/pages/FarmMapAnalysis.jsx) | Main changes — `MapViewer` canvas draw extension, new state, handlers, toolbar, side panel list |
| [pointInPolygon.js](file:///d:/M3%20Projects/Coconut_Leaf_Disease_Detection/frontend/src/utils/pointInPolygon.js) | [NEW] Ray-casting utility |

> [!IMPORTANT]
> **Backend: Zero changes required.** All tree coordinate data (`cx_px`, `cy_px`) is already returned by `GET /farm-map/result/<sid>`. The polygon filter is pure client-side math.

---

## Edge Cases & Constraints

| Case | Handling |
|---|---|
| `< 3` points when "Done" clicked | Button disabled; keyboard Enter ignored |
| Self-intersecting polygon | Ray-casting still works (even-odd fill rule); no special handling needed |
| Tree centroid exactly on edge | Treated as inside (floating-point edge case is acceptable) |
| Zoom/pan while drawing | Points stored in **image-space** coordinates (divided by `scale`, minus `tx/ty`) — zoom/pan doesn't invalidate them |
| Tree selected from list that's outside boundary after redraw | `selectedTree` is cleared on any `handleBoundaryRedraw` / `handleBoundaryClear` call |
| Report generation with boundary active | `buildDroneVideoAnalysisData` receives `visibleTrees` instead of `trees` — report only covers in-field trees |
| Boundary persists after "New Analysis" reset | `handleReset` extended to also reset `boundaryMode` and `boundaryPoints` |

---

## Open Questions

> [!NOTE]
> **Q1 — Boundary persistence**: Should the drawn boundary be saved to `localStorage` per session ID so it survives page refresh? (Minimal extra work — low priority)

> [!NOTE]
> **Q2 — Multiple fields**: Should the user be able to define multiple separate boundary polygons (e.g. two plots on the same farm)? If yes, the data model changes from a single `boundaryPoints[]` to `boundaries[][]` and the filter becomes "inside *any* polygon".

> [!NOTE]
> **Q3 — Edit vertices**: After closing the polygon, should the user be able to drag individual corner points to adjust the boundary without redrawing from scratch?

> [!NOTE]
> **Q4 — Minimum tree count**: If the drawn boundary contains 0 trees, show a warning toast rather than silently showing an empty panel?
