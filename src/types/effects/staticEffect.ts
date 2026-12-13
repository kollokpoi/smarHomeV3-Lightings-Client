import { BaseEffect } from "./BaseEffect";
import type { Rgb } from "../pixel";
import { LIGHT_EFFECTS } from "../preferences/enums";
import type { BaseEffectSettingsDto } from "../api";

export class StaticEffect extends BaseEffect {
    constructor(settings: BaseEffectSettingsDto) {
        super(settings);
        this.type = LIGHT_EFFECTS.STATIC;
    }

    public getColor(_now: number, _index: number, _baseColor?: Rgb): Rgb {
        return { ...this.color };
    }
}