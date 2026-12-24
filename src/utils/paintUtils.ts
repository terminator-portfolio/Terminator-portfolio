/**
 * Pure color and raster helpers for the lightweight Windows XP Paint canvas app.
 * Zero DOM dependencies so every helper can be unit-tested directly under node:test.
 */

export const XP_PAINT_PALETTE_TOP = [
  '#000000',
  '#808080',
  '#800000',
  '#808000',
  '#008000',
  '#008080',
  '#000080',
  '#800080',
  '#808040',
  '#004040',
  '#0080ff',
  '#004080',
  '#8000ff',
  '#804000',
] as const;

export const XP_PAINT_PALETTE_BOTTOM = [
  '#ffffff',
  '#c0c0c0',
  '#ff0000',
  '#ffff00',
  '#00ff00',
  '#00ffff',
  '#0000ff',
  '#ff00ff',
  '#ffff80',
  '#00ff80',
  '#80ffff',
  '#8080ff',
  '#ff0080',
  '#ff8040',
] as const;

export type RgbaTuple = [number, number, number, number];

export function hexToRgba(hex: string): RgbaTuple {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b, 255];
  }
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b, 255];
}

export function rgbaToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

/**
 * Iterative scanline flood-fill operating directly on an RGBA Uint8ClampedArray.
 * Returns the number of pixels recolored.
 */
export function floodFillPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  startX: number,
  startY: number,
  fillRgba: RgbaTuple,
  tolerance = 16
): number {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return 0;

  const startOffset = (sy * width + sx) * 4;
  const targetR = data[startOffset];
  const targetG = data[startOffset + 1];
  const targetB = data[startOffset + 2];
  const targetA = data[startOffset + 3];

  const [fillR, fillG, fillB, fillA] = fillRgba;

  // No-op if target color already matches fill color
  if (
    Math.abs(targetR - fillR) <= 2 &&
    Math.abs(targetG - fillG) <= 2 &&
    Math.abs(targetB - fillB) <= 2 &&
    Math.abs(targetA - fillA) <= 2
  ) {
    return 0;
  }

  const matchesTarget = (offset: number) =>
    Math.abs(data[offset] - targetR) <= tolerance &&
    Math.abs(data[offset + 1] - targetG) <= tolerance &&
    Math.abs(data[offset + 2] - targetB) <= tolerance &&
    Math.abs(data[offset + 3] - targetA) <= tolerance;

  const visited = new Uint8Array(width * height);
  const stack: number[] = [sx, sy];
  let filledCount = 0;

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const idx = y * width + x;
    if (visited[idx]) continue;

    let left = x;
    while (left > 0 && !visited[y * width + (left - 1)] && matchesTarget((y * width + (left - 1)) * 4)) {
      left--;
    }

    let right = x;
    while (
      right < width - 1 &&
      !visited[y * width + (right + 1)] &&
      matchesTarget((y * width + (right + 1)) * 4)
    ) {
      right++;
    }

    let spanAbove = false;
    let spanBelow = false;

    for (let cx = left; cx <= right; cx++) {
      const cIdx = y * width + cx;
      visited[cIdx] = 1;
      const offset = cIdx * 4;
      data[offset] = fillR;
      data[offset + 1] = fillG;
      data[offset + 2] = fillB;
      data[offset + 3] = fillA;
      filledCount++;

      if (y > 0) {
        const upIdx = (y - 1) * width + cx;
        const upMatch = !visited[upIdx] && matchesTarget(upIdx * 4);
        if (!spanAbove && upMatch) {
          stack.push(cx, y - 1);
          spanAbove = true;
        } else if (spanAbove && !upMatch) {
          spanAbove = false;
        }
      }

      if (y < height - 1) {
        const downIdx = (y + 1) * width + cx;
        const downMatch = !visited[downIdx] && matchesTarget(downIdx * 4);
        if (!spanBelow && downMatch) {
          stack.push(cx, y + 1);
          spanBelow = true;
        } else if (spanBelow && !downMatch) {
          spanBelow = false;
        }
      }
    }
  }

  return filledCount;
}
