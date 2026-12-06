const IOR = 1.5;
const MAX_T = 0.88;

/**
 * Convex bezel optical refraction factor (0 at inner bevel edge -> 1 at outer rim).
 * Models a curved quarter-circle glass lip via Snell's law with a smooth entry ramp
 * so the frosted centre blends seamlessly into the refracted perimeter.
 */
function bezelBend(edge: number) {
  const t = edge * MAX_T;
  const slope = t / Math.sqrt(1 - t * t);
  const incident = Math.atan(slope);
  const refracted = Math.asin(Math.sin(incident) / IOR);
  const shift = Math.tan(incident - refracted);
  const smooth = edge * edge * (3 - 2 * edge);
  return shift * (0.28 + 0.72 * smooth);
}

const MAX_BEND = bezelBend(1);

/**
 * Builds the lens map for one glass element. Red and green carry the inward displacement
 * of the curved rim, blue carries how strongly the sharp refracted rim shows through the frosted centre.
 */
export function displacementMap(
  width: number,
  height: number,
  radius: number,
  bevel: number
) {
  if (typeof document === "undefined" || !width || !height) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const image = context.createImageData(width, height);
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const corner = Math.min(radius, halfWidth, halfHeight);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfWidth;
      const py = y + 0.5 - halfHeight;
      const qx = Math.abs(px) - (halfWidth - corner);
      const qy = Math.abs(py) - (halfHeight - corner);
      let depth: number;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const length = Math.hypot(qx, qy);
        depth = corner - length;
        nx = (-Math.sign(px) * qx) / length;
        ny = (-Math.sign(py) * qy) / length;
      } else if (qx > qy) {
        depth = corner - qx;
        nx = -Math.sign(px);
      } else {
        depth = corner - qy;
        ny = -Math.sign(py);
      }
      const edge = depth >= 0 && depth < bevel ? 1 - depth / bevel : 0;
      const bend = edge > 0 ? bezelBend(edge) / MAX_BEND : 0;
      const rimMask = edge * edge * (3 - 2 * edge);
      const offset = (y * width + x) * 4;
      image.data[offset] = Math.round(128 + nx * bend * 127);
      image.data[offset + 1] = Math.round(128 + ny * bend * 127);
      image.data[offset + 2] = Math.round(rimMask * 255);
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}
