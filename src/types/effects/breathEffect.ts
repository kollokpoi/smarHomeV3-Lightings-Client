import { BaseEffect } from "./BaseEffect";
import type { Rgb } from "../pixel";
import { LIGHT_EFFECTS } from "../preferences/enums";
import type { BreathEffectSettingsDto } from "../api";

export class BreathEffect extends BaseEffect {
    private periodMs: number = 2000;

    constructor(settings: BreathEffectSettingsDto,) {
        super(settings);
        this.type = LIGHT_EFFECTS.BREATH;
        this.periodMs = settings.periodMs || 2000;
    }


    public getColor(now: number, _index: number, baseColor?: Rgb): Rgb {
        const multiplier = this.getMultiplier(now);
        const source = baseColor && (baseColor.r !== 0 || baseColor.g !== 0 || baseColor.b !== 0)
            ? baseColor
            : this.color;

        return {
            r: Math.round(source.r * multiplier / 255),
            g: Math.round(source.g * multiplier / 255),
            b: Math.round(source.b * multiplier / 255),
            a: Number((multiplier / 255).toFixed(2)),
        };
    }

    public getMultiplier(time: number): number {
        const phase = (time - this.startTime) % this.periodMs;
        const angle = (phase / this.periodMs) * 2 * Math.PI;
        const brightness = (Math.cos(angle) + 1) / 2;
        return Math.round(brightness * this.intensity);
    }

    public setParam(key: string, value: number): void {
        if (key === "period") this.periodMs = value;
        else super.setParam(key, value);
    }
    
    public toJson(): BreathEffectSettingsDto {
        return {
            ...super.toJson(),
            periodMs: this.periodMs,
        };
    }
}