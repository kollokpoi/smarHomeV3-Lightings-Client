import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue';

export function usePixelLayout(pixelCount: Ref<number>, containerRef: Ref<HTMLElement | null>) {
    const width = ref(0);
    const height = ref(0);

    function onResize() {
        if (containerRef.value) {
            width.value = containerRef.value.clientWidth;
            height.value = containerRef.value.clientHeight;
        }
    }

    const aspect = computed(() => height.value / width.value);

    const pixelsPerRow = computed(() =>
        Math.round(pixelCount.value / (2 * (1 + aspect.value)) + 2)
    );

    const pixelsPerColumn = computed(() =>
        Math.round((pixelCount.value - 2 * pixelsPerRow.value - 4) / 2)
    );

    const topPixels = computed(() => ({
        start: 0,
        end: pixelsPerRow.value,
    }));

    const rightPixels = computed(() => ({
        start: pixelsPerRow.value,
        end: pixelsPerRow.value + pixelsPerColumn.value,
    }));

    const bottomPixels = computed(() => ({
        start: pixelsPerRow.value + pixelsPerColumn.value,
        end: pixelsPerRow.value * 2 + pixelsPerColumn.value,
    }));

    const leftPixels = computed(() => ({
        start: pixelsPerRow.value * 2 + pixelsPerColumn.value,
        end: pixelCount.value,
    }));

    onMounted(() => {
        onResize();
        window.addEventListener('resize', onResize);
    });

    onUnmounted(() => {
        window.removeEventListener('resize', onResize);
    });

    return {
        width,
        height,
        aspect,
        pixelsPerRow,
        pixelsPerColumn,
        topPixels,
        rightPixels,
        bottomPixels,
        leftPixels,
    };
}