import { BaseEffect } from "./BaseEffect";
import type { Rgb } from "../pixel";
import { hsvToRgb } from "@/utils/color";
import { LIGHT_EFFECTS } from "../preferences/enums";
import type { RainbowEffectSettingsDto } from "../api";

export class RainbowEffect extends BaseEffect {
    public hueStart: number = 0;
    public deltaHue: number = 7;

    constructor(settings: RainbowEffectSettingsDto) {
        super(settings);
        this.type = LIGHT_EFFECTS.RAINBOW;
        this.hueStart = settings.hueStart || 0;
        this.deltaHue = settings.deltaHue || 7;
    }

    public getColor(now: number, index: number, _baseColor?: Rgb): Rgb {
        const baseHue = (this.hueStart + (now * this.speed) / 256) % 256;
        const hue = (baseHue + index * this.deltaHue) % 256;
        return hsvToRgb(hue, 255, this.intensity);
    }

    public setParam(key: string, value: number): void {
        if (key === "delta_hue") this.deltaHue = value;
        else if (key === "hue_start") this.hueStart = value;
        else super.setParam(key, value);
    }

    public toJson(): RainbowEffectSettingsDto {
        return {
            ...super.toJson(),
            hueStart: this.hueStart,
            deltaHue: this.deltaHue,
        };
    }
}