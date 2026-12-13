<template>
  <div class="pixel flex-1" v-if="pixel" :style="style" :class="classes" @click="onMouseClick" />
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useLedStore } from "@/stores";

const props = defineProps<{ position: number, isHorizontal: boolean, isReversed: boolean }>();
const ledStore = useLedStore();

const pixel = computed(() => ledStore.pixelAt(props.position));

const classes = computed(() => {
  const p = pixel.value;
  if (!p || !p.selected) return ["pixel"];

  const c = ["pixel", "selected"];

  if (props.isHorizontal) {
    c.push("horizontal");
    if (p.isFirstSelected) c.push(props.isReversed ? "last-horizontal" : "first-horizontal");
    if (p.isLastSelected) c.push(props.isReversed ? "first-horizontal" : "last-horizontal");
  } else {
    c.push("vertical");
    if (p.isFirstSelected) c.push(props.isReversed ? "last-vertical" : "first-vertical");
    if (p.isLastSelected) c.push(props.isReversed ? "first-vertical" : "last-vertical");
  }

  return c;
});

const style = computed(() => {
    if (!pixel.value) return {};
    const currentColor = pixel.value.currentColor;

    if (!pixel.value.active) {
        return { backgroundColor: 'transparent' };
    }

    if (currentColor.a !== undefined) {
        return { backgroundColor: `rgba(${currentColor.r}, ${currentColor.g}, ${currentColor.b}, ${currentColor.a})` };
    }

    return { backgroundColor: `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})` };
});

const onMouseClick = () => {
  ledStore.select(props.position);
};

</script>

<style scoped>
.pixel {
  user-select: none;
  cursor: pointer;
  box-sizing: border-box;
}

.selected {
  --border-currentColor: #000000;
  --border-width: 2px;
}

.horizontal {
  border-top: var(--border-width) solid var(--border-currentColor);
  border-bottom: var(--border-width) solid var(--border-currentColor);
}

.vertical {
  border-left: var(--border-width) solid var(--border-currentColor);
  border-right: var(--border-width) solid var(--border-currentColor);
}

.first-horizontal {
  border-left: var(--border-width) solid var(--border-currentColor);
}

.last-horizontal {
  border-right: var(--border-width) solid var(--border-currentColor);
}

.first-vertical {
  border-top: var(--border-width) solid var(--border-currentColor);
}

.last-vertical {
  border-bottom: var(--border-width) solid var(--border-currentColor);
}
</style>