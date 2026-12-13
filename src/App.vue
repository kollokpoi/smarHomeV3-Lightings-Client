<template>
  <div class="w-full h-screen max-h-full flex flex-col bg-back-primary" ref="pixelsHolder">
    <div class="w-full h-4 flex">
      <Pixel v-for="pixel in pixels.slice(topPixels.start, topPixels.end)" :key="pixel.position"
        :position="pixel.position" :isHorizontal="true" :isReversed="false" />
    </div>
    <div class="flex w-full flex-1 justify-between items-center">
      <div class="h-full w-4 flex flex-col-reverse">
        <Pixel v-for="pixel in pixels.slice(leftPixels.start, leftPixels.end)" :key="pixel.position"
          :position="pixel.position" :isHorizontal="false" :isReversed="true" />
      </div>
      <div class="flex-1 p-5 w-full h-full flex flex-col">
        <div class="w-full">
          <div class="w-full flex justify-between pb-2 mb-2 border-b-1 border-font-primary">
            <p class="text-font-primary">Пресеты</p>
            <button class="w-8 h-8 p-0 flex items-center justify-center cursor-pointer rounded-full bg-gray-200"
              @click="isPresetsExpanded = !isPresetsExpanded">
              <i class="pi pi-angle-down transition-all duration-300" :class="isPresetsExpanded ? '' : 'rotate-180'" />
            </button>
          </div>
          <Transition name="expand">
            <div v-show="isPresetsExpanded" class="flex w-full gap-2 overflow-x-auto overflow-y-hidden">
              <Preset v-for="(preset, index) in presets" :key="preset.name" :index="index" />
            </div>
          </Transition>
        </div>
        <div class="flex-1 flex flex-col justify-center">
          <div class="w-full flex flex-col gap-2 md:gap-5" v-if="selectedRange">
            <div class="flex w-full gap-5 flex-row">
              <FormItem label="Тип эффекта">
                <Select v-model="effectType" :options="getLightEffectOptions" optionValue="value" optionLabel="label"
                  class="w-full" />
              </FormItem>
              <FormItem label="Цвет">
                <ColorPicker v-model="effectColor" class="w-full flex-1" format="rgb" />
              </FormItem>
            </div>
            <FormItem :label="`Яркость: ${brightness}`">
              <Slider :modelValue="brightness" @update:modelValue="updateBrightness" :min="0" :max="255"
                class="w-full" />
            </FormItem>
            <div class="flex w-full flex-row px-2 gap-2 md:gap-5">
              <FormItem :label="`Начало: ${selectedRange.start}`">
                <Slider :modelValue="selectedRange.start" @update:modelValue="updateStart" :min="0"
                  :max="selectedRange.end" class="w-full" />
              </FormItem>
              <FormItem :label="`Конец: ${selectedRange.end}`">
                <Slider :modelValue="selectedRange.end" @update:modelValue="updateEnd" :min="selectedRange.start"
                  :max="pixels.length" class="w-full" />
              </FormItem>
            </div>
            <FormItem label="Слой">
              <div class="flex w-full justify-between gap-2 md:gap-5">
                <Tag v-for="value in maxLayers + 1" :key="value" :value="value - 1" class="flex-1 cursor-pointer"
                  :severity="selectedRange.layer == value - 1 ? 'danger' : 'info'" @click="updateLayer(value - 1)" />
              </div>
            </FormItem>
          </div>
        </div>
        <div class="grid grid-cols-2 md:flex justify-center gap-4">
          <Button class="text-xs md:text-base" label="Удалить" :disabled="selectedPreset === null" @click="removePreset" />
          <Button class="text-xs md:text-base" label="Применить" :disabled="selectedPreset === null || selectedPreset.isUpdated"
            @click="applyPreset" />
          <Button class="text-xs md:text-base" label="Сохранить" :disabled="selectedPreset !== null && !selectedPreset.isUpdated"
            @click="savePreset" />
          <Button class="text-xs md:text-base" label="Новый диапазон" @click="addRange" />
          <Button class="text-xs col-span-2 md:text-base" label="Удалить диапазон" :disabled="selectedRange === null" @click="removeRange" />
        </div>
      </div>
      <div class="h-full w-4 flex flex-col">
        <Pixel v-for="pixel in pixels.slice(rightPixels.start, rightPixels.end)" :key="pixel.position"
          :position="pixel.position" :isHorizontal="false" :isReversed="false" />
      </div>
    </div>
    <div class="w-full h-4 flex flex-row-reverse">
      <Pixel v-for="pixel in pixels.slice(bottomPixels.start, bottomPixels.end)" :key="pixel.position"
        :position="pixel.position" :isHorizontal="true" :isReversed="true" />
    </div>
  </div>
  <Dialog v-model:visible="isPresetNameVisible" modal header="Название пресета" :style="{ width: '24rem' }">
    <FloatLabel class="mt-5">
      <label for="email">Название</Label>
      <InputText id="email" v-model="presetName" class="w-full" />
    </FloatLabel>
    <template #footer>
      <Button severity="secondary" variant="outlined" @click="isPresetNameVisible = false">Отменить</Button>
      <Button @click="createPreset">Сохранить</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useLedStore } from "@/stores";
import { getLightEffectOptions } from "@/helpers";
import { computed, onMounted, onUnmounted, ref } from "vue";
import Pixel from "@/components/Pixel.vue";
import { storeToRefs } from "pinia";
import { useRangeEditor } from "@/composables/useRangeEditor";
import FormItem from "./components/FormItem.vue";
import Preset from "./components/Preset.vue";
import { usePixelLayout } from "./composables/usePixelLayout.ts";

const pixelsHolder = ref<HTMLElement | null>(null);
const isPresetsExpanded = ref(true);
const ledStore = useLedStore();

const { selectedRange, pixels, maxLayers, brightness, presets, selectedPreset } = storeToRefs(ledStore);
const { effectType, effectColor, 
  isPresetNameVisible, presetName, 
  removePreset, createPreset, savePreset, 
  updateBrightness, updateLayer, updateStart, updateEnd, 
  addRange, removeRange, applyPreset } = useRangeEditor();

const { topPixels, rightPixels, bottomPixels, leftPixels } = usePixelLayout(
  computed(() => pixels.value.length),
  pixelsHolder
);


let animFrameId: number;
function loop() {
  ledStore.renderFrame(Date.now());
  animFrameId = requestAnimationFrame(loop);
}

onMounted(() => {
  ledStore.init();
  animFrameId = requestAnimationFrame(loop);
});

onUnmounted(() => {
  cancelAnimationFrame(animFrameId);
});

</script>
<style>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 200px;
}

.p-colorpicker.w-full .p-colorpicker-preview {
  width: 100%;
  height: 100%;
}
</style>
