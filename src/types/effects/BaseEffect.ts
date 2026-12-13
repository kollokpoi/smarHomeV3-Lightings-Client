import { BreathEffect, RainbowEffect, StaticEffect } from ".";
import type { BaseEffectSettingsDto, BreathEffectSettingsDto, RainbowEffectSettingsDto } from "@/types/api";
import type { Rgb } from "../pixel";
import { LIGHT_EFFECTS, type LightEffects } from "../preferences/enums";

export class BaseEffect {
    public type: LightEffects = LIGHT_EFFECTS.STATIC;
    public color: Rgb = { r: 255, g: 0, b: 0 };
    public speed: number = 128;
    public intensity: number = 255;
    protected startTime: number = 0;

    constructor(settings: BaseEffectSettingsDto) {
        this.color = settings.color || { r: 255, g: 0, b: 0 };
        this.speed = settings.speed || 128;
        this.intensity = settings.intensity || 255;
        this.startTime = Date.now();
    }

    /** Вычислить цвет для одного пикселя.
     * @param _now - текущее время мс
     * @param _index - позиция пикселя
     * @param _baseColor - цвет нижнего слоя (undefined если нет)
     */
    public getColor(_now: number, _index: number, _baseColor?: Rgb): Rgb {
        return { ...this.color };
    }

    public setParam(key: string, value: number): void {
        switch (key) {
            case "speed": this.speed = value; break;
            case "intensity": this.intensity = value; break;
            case "r": this.color.r = value; break;
            case "g": this.color.g = value; break;
            case "b": this.color.b = value; break;
        }
    }

    public getColorObject(): Rgb {
        return this.color;
    }

    public toJson(): BaseEffectSettingsDto {
        return {
            type: this.type,
            color: this.color,
            speed: this.speed,
            intensity: this.intensity
        }
    }
    public static fromJson(json: BaseEffectSettingsDto): BaseEffect {
        switch (json.type) {
            case LIGHT_EFFECTS.STATIC: {
                return new StaticEffect(json);
            }
            case LIGHT_EFFECTS.BREATH: {
                const breathDto = json as BreathEffectSettingsDto;
                return new BreathEffect(breathDto);
            }
            case LIGHT_EFFECTS.RAINBOW: {
                const rainbowDto = json as RainbowEffectSettingsDto;
                return new RainbowEffect(rainbowDto);
            }
        }
    }
}