import type { Rgb } from "../types/pixel";

export function hsvToRgb(h: number, s: number, v: number): Rgb {
    if (s === 0) return { r: v, g: v, b: v };

    const hNorm = (h % 256) / 255;
    const sNorm = s / 255;
    const vNorm = v / 255;

    const h6 = hNorm * 6;
    const sector = Math.floor(h6);
    const fraction = h6 - sector;

    const p = vNorm * (1 - sNorm);
    const q = vNorm * (1 - sNorm * fraction);
    const t = vNorm * (1 - sNorm * (1 - fraction));

    let r: number, g: number, b: number;
    switch (sector % 6) {
        case 0: r = vNorm; g = t; b = p; break;
        case 1: r = q; g = vNorm; b = p; break;
        case 2: r = p; g = vNorm; b = t; break;
        case 3: r = p; g = q; b = vNorm; break;
        case 4: r = t; g = p; b = vNorm; break;
        case 5: r = vNorm; g = p; b = q; break;
        default: r = 0; g = 0; b = 0;
    }

    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255),
    };
}