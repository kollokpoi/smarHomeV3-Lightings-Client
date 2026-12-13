import { reactive } from "vue";
export interface Rgb {
    r: number;
    g: number;
    b: number;
    a?: number;
}

export interface PixelData {
    position: number;
    currentColor: Rgb;
    selected: boolean;
    active: boolean;
    isFirstSelected: boolean;
    isLastSelected: boolean;
    hasBaseColor: boolean;
}

export function createPixel(position: number) {
    return reactive<PixelData>({
        position,
        selected: false,
        currentColor: { r: 0, g: 0, b: 0 },
        active: false,
        isFirstSelected: false,
        isLastSelected: false,
        hasBaseColor: false
    });
}