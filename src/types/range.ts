import { getDefaultEffect } from "@/helpers/effectGetter"
import type { BaseEffect } from "./effects/BaseEffect"

export class Range {
    id: number
    start: number
    end: number
    layer: number
    effect: BaseEffect
    active: boolean
    isSelected: boolean
    isPreview: boolean
    constructor(id: number, start: number, end: number, layer: number, effect: BaseEffect = getDefaultEffect(), active: boolean = true, isPreview: boolean = false, isSelected: boolean = false) {
        this.id = id
        this.start = start
        this.end = end
        this.layer = layer
        this.active = active
        this.effect = effect
        this.isSelected = isSelected
        this.isPreview = isPreview
    }

    
}