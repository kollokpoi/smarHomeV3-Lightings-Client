import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import { createPixel, type PixelData, type Rgb } from "@/types/pixel";
import { Range } from "@/types/range";
import usePreferencesStore from "./preferencesStore";
import { apiService } from "@/services/apiService";
import { getDefaultEffect, getEffectFromSettings } from "@/helpers/effectGetter";
import type { BaseEffectSettingsDto, PresetDto, RangeSettingsDto } from "@/types/api";
import type { Preset } from "@/types/preset";
import { BreathEffect } from "@/types/effects";


const useLedStore = defineStore("led", () => {
    const colorBuffer = ref(new Uint8Array(0));
    const activeBuffer = ref(new Uint8Array(0));

    const preferences = usePreferencesStore();

    const pixels = ref<PixelData[]>([]);
    const ranges = ref<Range[]>([]);
    const presets = ref<Preset[]>([]);

    const selectedPreset = ref<Preset | null>(null);
    const originalPreset = ref<string | null>(null);

    const selectedRange = ref<Range | null>(null);
    const selectedLayer = ref<number | null>(null);

    const maxLayers = ref(8);
    const brightness = ref(255);
    const power = ref(true);
    const isAllSelected = ref(false);

    const isLoading = ref(false);

    //#region Computed
    const pixelsCount = computed(() => pixels.value.length);

    const activeRanges = computed(() =>
        ranges.value.filter(r => r.active)
    );

    const rangesByLayer = computed(() =>
        [...activeRanges.value].sort((a, b) => a.layer - b.layer)
    );

    function pixelAt(position: number): PixelData | undefined {
        return pixels.value[position];
    }

    //#endregion

    async function init() {
        isLoading.value = true;
        reset();
        const state = await apiService.getState();
        if (state.success) {
            const count = state.data.ledCount

            colorBuffer.value = new Uint8Array(count * 3);
            activeBuffer.value = new Uint8Array(count);
            pixels.value = Array.from({ length: count }, (_, i) => createPixel(i));
            brightness.value = state.data.brightness;
            const stateRanges = settingsToRange(state.data.ranges);
            ranges.value = stateRanges;
        } else {

        }

        const presetResponse = await apiService.getPresets();
        if (presetResponse.success) {
            const presetData = presetResponse.data;
            presets.value = presetData.map(
                p => ({
                    isSelected: false,
                    isUpdated: false,
                    name: p.name,
                    brightness: p.brightness,
                    power: p.power,
                    ranges: settingsToRange(p.ranges, true)
                })
            );
        }
        isLoading.value = false;
    }

    function settingsToRange(settings: RangeSettingsDto[], isPreview: boolean = false): Range[] {
        return settings.map((r, index) => {
            const effect = r.effect ? getEffectFromSettings(r.effect) : getDefaultEffect();
            const layer = r.layer || 0;
            return new Range(r.id ?? index, r.start, r.end, layer, effect, r.active, isPreview, false);
        });
    }

    function rangeToSettings(settings: Range[]): RangeSettingsDto[] {
        return settings.map((r) => ({
            id: r.id,
            start: r.start,
            end: r.end,
            layer: r.layer,
            active: r.active,
            effect: r.effect.toJson() as BaseEffectSettingsDto,
        }));
    }

    //#region Ranges
    async function addRange(range: Range) {
        ranges.value.push(range);
        selectedRange.value = range;
    }

    function removeRange(id: number) {
        if (selectedRange.value?.id === id) {
            selectedRange.value.isSelected = false;
            selectedRange.value = null;
        }
        ranges.value = ranges.value.filter(r => r.id !== id);
    }


    function clearRanges() {
        ranges.value = [];
    }

    //#endregion

    //#region Select
    function select(position: number) {
        if (preferences.isSelectAllMode) {
            isAllSelected.value = !isAllSelected.value;
            pixels.value.forEach(p => p.selected = isAllSelected.value);
        }
        else if (preferences.isSelectRangeMode) {
            const rangesToFind = selectedPreset.value ? selectedPreset.value.ranges : ranges.value;
            const range = rangesToFind
                .filter(r => r.start <= position && r.end >= position)
                .sort((a, b) => b.layer - a.layer)[0];
            if (!range) return;

            const isSelected = !range.isSelected;
            range.isSelected = isSelected;

            if (selectedRange.value && selectedRange.value.id !== range.id) selectedRange.value.isSelected = false;
            selectedRange.value = isSelected ? range : null;

        }
        updateSelect();
    }

    function updateSelect() {
        if (preferences.isSelectRangeMode) {
            pixels.value.forEach(p => { p.isFirstSelected = false; p.isLastSelected = false; p.selected = false });

            const range = selectedRange.value;
            if (!range) return;
            for (let i = range.start; i <= range.end; i++) {
                if (!pixels.value[i]) continue;
                pixels.value[i]!.selected = true;
            }

            if (pixels.value[range.start] && pixels.value[range.end]) {
                pixels.value[range.start]!.isFirstSelected = true;
                pixels.value[range.end]!.isLastSelected = true;
            }
        }
    }

    function selectPreset(index: number) {
        const preset = presets.value[index];
        if (!preset) return;
        if (selectedPreset.value) selectedPreset.value.isSelected = false;

        rollbackPreset();

        selectedLayer.value = null;
        selectedRange.value = null;

        if (selectedPreset.value == preset) {
            originalPreset.value = null;
            selectedPreset.value = null;
        } else {
            preset.isSelected = true;
            selectedPreset.value = preset;
            saveOriginalPreset();
        }
    }
    //#endregion

    //#region Preset
    function saveOriginalPreset() {
        if (!selectedPreset.value || originalPreset.value) return;
        originalPreset.value = JSON.stringify(selectedPreset.value);
    }

    function rollbackPreset() {
        if (!originalPreset.value || !selectedPreset.value) return;
        const original = JSON.parse(originalPreset.value) as Preset;
        const preset = presets.value.find(p => p.name === original.name);
        if (preset) {
            preset.brightness = original.brightness;
            preset.power = original.power;
            preset.ranges = settingsToRange(original.ranges, true);
        }
        originalPreset.value = null;
    }

    async function applyPreset() {
        if (!selectedPreset.value) return
        const response = await apiService.applyPreset(selectedPreset.value);
        if (response.success) {
            await init();
        } else {
            console.error(response.message)
        }
    }

    async function createPreset(name: string) {
        if (selectedPreset.value) return
        const newPreset: PresetDto = {
            name,
            power: power.value,
            brightness: brightness.value,
            ranges: rangeToSettings(ranges.value as Range[])
        }

        const response = await apiService.addPreset(newPreset);
        if (response.success) {
            await init();
        }
    }

    async function updatePreset() {
        if (!selectedPreset.value) return
        const updatedPreset: PresetDto = {
            name: selectedPreset.value.name,
            power: selectedPreset.value.power,
            brightness: selectedPreset.value.brightness,
            ranges: rangeToSettings(selectedPreset.value.ranges as Range[])
        }

        const response = await apiService.updatePreset(updatedPreset);
        if (response.success) {
            await init();
        }
    }

    async function removePreset() {
        if (!selectedPreset.value) return

        const response = await apiService.deletePreset(selectedPreset.value.name);
        if (response.success) {
            await init();
        }
    }
    //#endregion

    function renderFrame(now: number) {
        const len = colorBuffer.value.length / 3;
        const factor = brightness.value / 255;

        colorBuffer.value.fill(0);
        activeBuffer.value.fill(0);

        const rangesToSort = selectedPreset.value ? selectedPreset.value.ranges : ranges.value;
        const sorted = selectedLayer.value
            ? rangesToSort.filter(r => r.layer === selectedLayer.value)
            : rangesToSort;

        // Разделяем на обычные и модуляторы
        const regular: Range[] = [];
        const modulators: Range[] = [];

        for (const range of sorted) {
            if (!range.active) continue;
            if (range.effect instanceof BreathEffect) {
                modulators.push(range as Range);
            } else {
                regular.push(range as Range);
            }
        }

        // Рендер: сначала обычные, потом модуляторы
        for (const group of [regular, modulators]) {
            for (const range of group) {
                for (let i = range.start; i <= range.end && i < len; i++) {
                    let baseColor: Rgb | undefined;
                    if (activeBuffer.value[i] === 1) {
                        const offset = i * 3;
                        baseColor = {
                            r: colorBuffer.value[offset] || 0,
                            g: colorBuffer.value[offset + 1] || 0,
                            b: colorBuffer.value[offset + 2] || 0,
                        };
                    }

                    const newColor = range.effect.getColor(now, i, baseColor);
                    const offset = i * 3;
                    colorBuffer.value[offset] = Math.round(newColor.r * factor);
                    colorBuffer.value[offset + 1] = Math.round(newColor.g * factor);
                    colorBuffer.value[offset + 2] = Math.round(newColor.b * factor);
                    activeBuffer.value[i] = 1;
                }
            }
        }

        // Присваиваем пикселям
        for (let i = 0; i < len; i++) {
            const p = pixels.value[i]!;
            const offset = i * 3;
            p.currentColor = {
                r: colorBuffer.value[offset] ?? 0,
                g: colorBuffer.value[offset + 1] ?? 0,
                b: colorBuffer.value[offset + 2] ?? 0,
            };
            p.active = activeBuffer.value[i] === 1;
        }
    }

    function reset() {
        selectedLayer.value = null
        selectedRange.value = null
        selectedPreset.value = null
        presets.value = []
        ranges.value = []
    }

    watch(selectedRange, () => {
        updateSelect();
    }, { deep: true });

    return {
        pixels,
        ranges,
        brightness,
        power,
        activeRanges,
        rangesByLayer,
        selectedRange,
        selectedLayer,
        selectedPreset,
        maxLayers,
        presets,
        pixelsCount,

        removePreset,
        settingsToRange,
        pixelAt,
        init,
        addRange,
        removeRange,
        clearRanges,
        renderFrame,
        reset,
        select,
        selectPreset,
        applyPreset,
        createPreset,
        updatePreset
    };
});

export default useLedStore;
