import type { Rgb } from "@/types/pixel";
import type { LightEffects } from "@/types/preferences/enums";

export interface BaseEffectSettingsDto {
    type: LightEffects;
    speed: number;
    intensity: number;
    color: Rgb;
}

export interface RainbowEffectSettingsDto extends BaseEffectSettingsDto {
    hueStart: number;
    deltaHue: number;
}

export interface BreathEffectSettingsDto extends BaseEffectSettingsDto {
    periodMs: number;
}