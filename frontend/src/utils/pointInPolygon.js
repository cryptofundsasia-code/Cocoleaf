/**
 * Ray-casting point-in-polygon test (even-odd rule).
 * Works for any convex or concave (non-self-intersecting) polygon.
 *
 * @param {number} px - X coordinate of the test point (orthomosaic pixels)
 * @param {number} py - Y coordinate of the test point (orthomosaic pixels)
 * @param {{ x: number, y: number }[]} polygon - Array of polygon vertices in order
 * @returns {boolean} true if (px, py) is inside the polygon
 */
export function pointInPolygon(px, py, polygon) {
  if (!polygon || polygon.length < 3) return false;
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
