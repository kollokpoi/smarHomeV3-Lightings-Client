<template>
    <div class="min-w-30 h-20 md:h-25 flex flex-col cursor-pointer p-2 rounded-sm" ref="pixelsHolder"
        @click="ledStore.selectPreset(index)" :class="[preset?.isSelected ? 'border-1' : '']">
        <div class="w-full h-2" :class="classes">
            <div class="flex-1" v-for="pixel in localPixels.slice(topPixels.start, topPixels.end)"
                :style="{ backgroundColor: `rgba(${pixel.r}, ${pixel.g}, ${pixel.b}, ${pixel.a})` }" />
        </div>
        <div class="flex w-full flex-1 justify-between items-center ">
            <div class="h-full w-2 flex-col-reverse" :class="classes">
                <div class="flex-1" v-for="pixel in localPixels.slice(leftPixels.start, leftPixels.end)"
                    :style="{ backgroundColor: `rgba(${pixel.r}, ${pixel.g}, ${pixel.b}, ${pixel.a})` }" />
            </div>
            <div class="flex-1 px-2">
                <p class="text-center text-xs text-font-primary">{{ preset?.name || 'Пусто' }}</p>
            </div>
            <div class="h-full w-2 flex-col" :class="classes">
                <div class="flex-1" v-for="pixel in localPixels.slice(rightPixels.start, rightPixels.end)"
                    :style="{ backgroundColor: `rgba(${pixel.r}, ${pixel.g}, ${pixel.b}, ${pixel.a})` }" />
            </div>
        </div>
        <div class="h-2 flex-row-reverse" :class="classes">
            <div class="flex-1" v-for="pixel in localPixels.slice(bottomPixels.start, bottomPixels.end)"
                :style="{ backgroundColor: `rgba(${pixel.r}, ${pixel.g}, ${pixel.b}, ${pixel.a})` }" />
        </div>
    </div>
</template>

<script lang="ts" setup>
import { usePixelLayout } from '@/composables/usePixelLayout';
import { useLedStore } from '@/stores';
import { BreathEffect } from '@/types/effects';
import type { Rgb } from '@/types/pixel';
import { storeToRefs } from 'pinia';
import { computed, onMounted, onUnmounted, ref, } from 'vue';
import { Range } from '@/types/range';

const props = defineProps<{ index: number }>();
const pixelsHolder = ref<HTMLElement | null>(null);
const isHover = ref<boolean>(false);
const ledStore = useLedStore();
const localPixels = ref<Rgb[]>([]);
let animFrameId: number;

const { pixelsCount, presets } = storeToRefs(ledStore);
const preset = computed(() => presets.value[props.index]);

const { topPixels, rightPixels, bottomPixels, leftPixels } = usePixelLayout(
    pixelsCount,
    pixelsHolder
);

const classes = computed(() => [
    'transition-all flex',
    isHover.value || preset.value?.isSelected ? 'blur-0' : 'blur-[2px]',
]);

function renderFrame() {
    if (!preset.value) return;

    localPixels.value = Array.from({ length: pixelsCount.value }, () => ({ r: 0, g: 0, b: 0, a: 0 }));
    const factor = preset.value.brightness / 255;
    const ranges = [...preset.value.ranges].sort((a, b) => a.layer - b.layer);

    const regular: Range[] = [];
    const modulators: Range[] = [];

    for (const range of ranges) {
        if (!range.active) continue;
        if (range.effect instanceof BreathEffect) {
            modulators.push(range as Range);
        } else {
            regular.push(range as Range);
        }
    }

    for (const group of [regular, modulators]) {
        for (const range of group) {
            for (let i = range.start; i <= range.end && i < pixelsCount.value; i++) {
                const baseColor = localPixels.value[i];
                const newColor = range.effect.getColor(Date.now(), i, baseColor);
                localPixels.value[i] = {
                    r: Math.round(newColor.r * factor),
                    g: Math.round(newColor.g * factor),
                    b: Math.round(newColor.b * factor),
                    a: newColor.a ?? 1,
                };
            }
        }
    }
}

function loop() {
    renderFrame()
    animFrameId = requestAnimationFrame(loop);
}

onMounted(() => {
    animFrameId = requestAnimationFrame(loop);
});

onUnmounted(() => {
    cancelAnimationFrame(animFrameId);
});

</script>