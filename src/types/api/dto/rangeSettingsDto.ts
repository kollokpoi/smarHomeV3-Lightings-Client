import type { BaseEffectSettingsDto } from "."

export interface RangeSettingsDto {
    id?: number
    start: number
    end: number
    layer?: number
    effect?: BaseEffectSettingsDto
    active?: boolean
}