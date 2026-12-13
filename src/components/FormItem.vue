<template>
    <div :class>
        <label class="text-sm text-font-primary">{{ label }}</label>
        <slot />
    </div>
</template>

<script lang="ts" setup>
withDefaults(defineProps<{ label: string, class?: string }>(), {
    label: '',
    class: 'w-full flex flex-col gap-2 my-2'
});
</script>