import { nextTick, ref, watch } from 'vue';
import { useLedStore } from '@/stores';
import { storeToRefs } from 'pinia';
import { LIGHT_EFFECTS, type LightEffects } from '@/types/preferences/enums';
import type { Rgb } from '@/types/pixel';
import { getDefaultEffect, getEffectFromSettings, getRange } from '@/helpers/effectGetter';
import { useWs } from './useWs';
import type { RangeSettingsDto } from '@/types/api';
import { Range } from '@/types/range';
import type { WSSuccessResponse } from '@/types/responses/wsSuccessResponse';
import type { WSEventResponse } from '@/types/responses/wsEventResponse';

export function useRangeEditor() {
    const ledStore = useLedStore();
    let colorDebounce: ReturnType<typeof setTimeout> | undefined;
    let brightnessDebounce: ReturnType<typeof setTimeout> | undefined;
    let startDebounce: ReturnType<typeof setTimeout> | undefined;
    let endDebounce: ReturnType<typeof setTimeout> | undefined;

    const { selectedRange, brightness, pixels, selectedPreset } = storeToRefs(ledStore);
    const { sendRequest, onEvent, init } = useWs();

    const effectType = ref<LightEffects>();
    const effectColor = ref<Rgb>({ r: 255, g: 255, b: 255 });
    const presetName = ref('');
    const isColorPickerVisible = ref(false);
    const isPresetNameVisible = ref(false);


    let ignoreChanges = false;

    watch(selectedRange, async (range) => {
        if (!range) {
            effectType.value = undefined;
            return;
        }
        ignoreChanges = true;
        effectType.value = range.effect.type;
        effectColor.value = { ...range.effect.color };
        await nextTick();
        ignoreChanges = false;
    }, { immediate: true });

    watch(effectType, async (type) => {
        if (!selectedRange.value || ignoreChanges) return;
        selectedRange.value.effect = getDefaultEffect(type);

        if (!selectedRange.value.isPreview)
            sendRequest({
                action: 'range/update', payload: {
                    id: selectedRange.value.id,
                    effect: { ...selectedRange.value.effect }
                }
            });
        isColorPickerVisible.value = type !== LIGHT_EFFECTS.RAINBOW;
        if (selectedPreset.value) selectedPreset.value.isUpdated = true;
    });

    watch(effectColor, async (currentColor) => {
        if (!selectedRange.value || ignoreChanges) return;
        if (!selectedRange.value.isPreview) {
            if (colorDebounce) clearTimeout(colorDebounce);
            colorDebounce = setTimeout(() => {
                if (!selectedRange.value) return;
                sendRequest({
                    action: 'range/update', payload: {
                        id: selectedRange.value.id,
                        effect: { ...selectedRange.value.effect, color: currentColor }
                    }
                });
                selectedRange.value!.effect.color = currentColor;
            }, 10);
        } else if (selectedPreset.value) {
            selectedPreset.value.isUpdated = true;
            selectedRange.value!.effect.color = currentColor;
        }
    });

    async function updateLayer(layer: number) {
        if (!selectedRange.value || ignoreChanges) return;
        if (!selectedRange.value.isPreview)
            sendRequest({
                action: 'range/update', payload: {
                    id: selectedRange.value.id,
                    layer: layer
                }
            });
        if (selectedPreset.value) selectedPreset.value.isUpdated = true;
        selectedRange.value.layer = layer;
    }

    function updateBrightness(value: number | number[]) {
        let brightnessToSet = (Array.isArray(value) ? value[0] : value) ?? 0;
        if (brightnessToSet < 0) brightnessToSet = 0;
        if (brightnessToSet > 255) brightnessToSet = 255;
        if (brightnessDebounce) clearTimeout(brightnessDebounce);

        brightnessDebounce = setTimeout(() => {
            sendRequest({ action: 'brightness', payload: { value: brightnessToSet } })
            brightness.value = brightnessToSet
        }, 10);

        if (selectedPreset.value) selectedPreset.value.isUpdated = true;
    }

    function updateStart(value: number | number[]) {
        const start = (Array.isArray(value) ? value[0] : value) ?? 0;
        if (!selectedRange.value || start > selectedRange.value.end || start < 0 || ignoreChanges) return;
        if (!selectedRange.value.isPreview) {
            if (startDebounce) clearTimeout(startDebounce);
            startDebounce = setTimeout(() => {
                if (!selectedRange.value) return;
                sendRequest({
                    action: 'range/update', payload: {
                        id: selectedRange.value.id,
                        start,
                        end: selectedRange.value.end
                    }
                })

                selectedRange.value.start = start;
            }, 10);
        } else if (selectedPreset.value) {
            selectedPreset.value.isUpdated = true;
            selectedRange.value.start = start;
        }
    }

    function updateEnd(value: number | number[]) {
        const end = (Array.isArray(value) ? value[0] : value) ?? 0;
        if (!selectedRange.value || end < selectedRange.value.start || end > pixels.value.length || ignoreChanges) return;
        if (!selectedRange.value.isPreview) {
            if (endDebounce) clearTimeout(endDebounce);
            endDebounce = setTimeout(async () => {
                if (!selectedRange.value) return;
                if (!selectedRange.value.isPreview) {
                    const result = await sendRequest({
                        action: 'range/update', payload: {
                            id: selectedRange.value.id,
                            start: selectedRange.value.start,
                            end
                        }
                    })
                    if (result.success) {
                        selectedRange.value.end = end;
                    }
                } else {
                    selectedRange.value.end = end;
                }


            }, 10);
        } else if (selectedPreset.value) {
            selectedPreset.value.isUpdated = true;
            selectedRange.value.end = end;
        }
    }

    function addRange() {
        const range = getRange(Math.round(pixels.value.length / 2));
        if (selectedPreset.value) {
            selectedPreset.value.isUpdated = true;
            selectedPreset.value.ranges.push(range);
        } else {
            sendRequest<WSSuccessResponse<number>>({
                action: 'range/add', payload: {
                    ...range,
                    effect: { ...range.effect }
                }
            }).then(({ data: rangeId }) => {
                if (rangeId) {
                    range.id = rangeId
                    ledStore.addRange(range)
                }
            });
        }

    }

    async function applyPreset() {
        ledStore.applyPreset();
    }

    async function removePreset() {
        if (!selectedPreset.value) return
        await ledStore.removePreset();
    }

    async function savePreset() {
        if (selectedPreset.value && selectedPreset.value.isUpdated) {
            await ledStore.updatePreset();
        } else {
            isPresetNameVisible.value = true;
        }
    }

    async function createPreset() {
        if (selectedPreset.value || presetName.value === '') return

        await ledStore.createPreset(presetName.value);
        isPresetNameVisible.value = false;
    }

    function removeRange() {
        if (!selectedRange.value) return
        const id = selectedRange.value.id
        if (selectedPreset.value) {
            selectedRange.value = null;
            selectedPreset.value.isUpdated = true;
            selectedPreset.value.ranges = selectedPreset.value.ranges.filter(r => r.id !== id);
        } else {
            sendRequest<WSSuccessResponse<number>>({ action: 'range/delete', payload: { id } }).then(() => ledStore.removeRange(id));
        }
    }


    init().then(() => {
        onEvent(async (event) => {
            const { event: action, payload } = event as WSEventResponse
            switch (action) {
                case 'range/add': {
                    const rangePayload = payload as RangeSettingsDto
                    if (rangePayload.id === undefined || rangePayload.start === undefined || !rangePayload.end === undefined) return
                    const effect = rangePayload.effect ? getEffectFromSettings(rangePayload.effect) : getDefaultEffect();
                    const layer = rangePayload.layer || 0;
                    ledStore.addRange(new Range(rangePayload.id, rangePayload.start, rangePayload.end, layer, effect));
                } break;

                case 'range/update': {
                    const rangePayload = payload as RangeSettingsDto
                    if (!rangePayload.id) return
                    const range = ledStore.ranges.find(r => r.id === rangePayload.id);
                    if (!range) return
                    if (rangePayload.start != null) range.start = rangePayload.start;
                    if (rangePayload.end != null) range.end = rangePayload.end;
                    if (rangePayload.layer != null) range.layer = rangePayload.layer;
                    if (rangePayload.effect) range.effect = getEffectFromSettings(rangePayload.effect);
                    if (range === selectedRange.value) {
                        ignoreChanges = true;
                        effectType.value = range.effect.type;
                        effectColor.value = { ...range.effect.color };
                        await nextTick();
                        ignoreChanges = false;
                    };
                } break;

                case 'range/delete': {
                    const rangePayload = payload as RangeSettingsDto
                    if (!rangePayload.id) return
                    ledStore.removeRange(rangePayload.id);
                } break;

                case 'brightness':
                    if ('value' in payload) {
                        brightness.value = payload.value;
                    }
                    break;

                case 'power':
                    // payload: { power }
                    break;

                case 'preset/apply':
                    ledStore.applyPreset();
                    break;
            }
        })
    })

    return {
        updateLayer,
        updateBrightness,
        updateStart,
        updateEnd,
        addRange,
        removeRange,
        removePreset,
        applyPreset,
        savePreset,
        createPreset,

        isColorPickerVisible,
        isPresetNameVisible,
        selectedRange,
        effectType,
        effectColor,
        presetName
    };
}