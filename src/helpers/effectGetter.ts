import type { BaseEffectSettingsDto, BreathEffectSettingsDto, RainbowEffectSettingsDto } from "@/types/api";
import { StaticEffect, BreathEffect, RainbowEffect } from "@/types/effects";
import type { BaseEffect } from "@/types/effects/BaseEffect";
import type { Rgb } from "@/types/pixel";
import { LIGHT_EFFECTS, type LightEffects } from "@/types/preferences/enums";
import { Range } from "@/types/range";

const baseSettings = {
    speed: 128,
    intensity: 255,
    color: { r: 0, g: 255, b: 255 }
}

export function getBaseEffectSettings(effectType?: LightEffects, color?: Rgb): BaseEffectSettingsDto {
    const base: BaseEffectSettingsDto = {
        type: effectType ?? LIGHT_EFFECTS.STATIC,
        ...baseSettings,
    }

    if (color) {
        base.color = color
    }

    switch (effectType) {
        case LIGHT_EFFECTS.BREATH:
            return { ...base, type: LIGHT_EFFECTS.BREATH, periodMs: 1000 } as BreathEffectSettingsDto
        case LIGHT_EFFECTS.RAINBOW:
            return { ...base, type: LIGHT_EFFECTS.RAINBOW, hueStart: 0, deltaHue: 7 } as RainbowEffectSettingsDto
        case LIGHT_EFFECTS.STATIC:
        default:
            return base
    }
}

export function getDefaultEffect(effectType?: LightEffects, color?: Rgb): BaseEffect {
    const settings = getBaseEffectSettings(effectType, color);
    switch (effectType) {
        case LIGHT_EFFECTS.STATIC: {
            return new StaticEffect(settings);
        }
        case LIGHT_EFFECTS.BREATH: {
            return new BreathEffect(settings as BreathEffectSettingsDto);
        }
        case LIGHT_EFFECTS.RAINBOW: {
            return new RainbowEffect(settings as RainbowEffectSettingsDto);
        }
        default: return new StaticEffect(settings);
    }
}

export function getRange(length: number): Range {
    const effect = getDefaultEffect();
    return new Range(0, 0, length, 0, effect, true, false, true);
}

export function getEffectFromSettings(settings: BaseEffectSettingsDto): BaseEffect {
    let effect: BaseEffect;

    switch (settings.type) {
        case LIGHT_EFFECTS.STATIC:
            effect = new StaticEffect(settings);
            break;
        case LIGHT_EFFECTS.BREATH:
            effect = new BreathEffect(settings as BreathEffectSettingsDto);
            break;
        case LIGHT_EFFECTS.RAINBOW:
            effect = new RainbowEffect(settings as RainbowEffectSettingsDto);
            break;
        default:
            effect = getDefaultEffect(settings.type);
    }

    return effect;
}
