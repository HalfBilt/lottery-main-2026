<script setup lang='ts'>
import type { IPrizeConfig } from '@/types/storeType'
import { useI18n } from 'vue-i18n'



defineProps<{
    temporaryPrize: IPrizeConfig
    addTemporaryPrize: () => void
    deleteTemporaryPrize: () => void
    prizeFontSize: number
}>()

const { t } = useI18n()
</script>

<template>
  <div class="h-20 w-72" :class="temporaryPrize.isShow ? 'current-prize' : ''">
    <div class="relative flex flex-row items-center justify-between w-full h-full shadow-xl card bg-base-100">
      <div
        v-if="temporaryPrize.isUsed"
        class="absolute z-50 w-full h-full bg-gray-800/70 item-mask rounded-xl"
      />
      <div class="items-center p-4 text-center card-body flex-1 overflow-hidden">
        <div class="tooltip tooltip-bottom w-full" :data-tip="temporaryPrize.name">
          <h2
            class="p-0 m-0 card-title font-bold leading-tight text-yellow-500/90 break-words whitespace-normal text-center w-full transition-all duration-300"
            :style="{ fontSize: `${prizeFontSize}px` }"
          >
            {{ temporaryPrize.name }}
          </h2>
        </div>
        <p
          class="z-40 p-0 m-0 text-white/70 mt-2 transition-all duration-300"
          :style="{ fontSize: `${Math.max(10, prizeFontSize - 4)}px` }"
        >
          {{ temporaryPrize.isUsedCount }}/{{ temporaryPrize.count }}
        </p>
        <div class="w-full mt-1">
          <progress
            class="w-full h-3 progress bg-white/10 progress-warning rounded-full" :value="temporaryPrize.isUsedCount"
            :max="temporaryPrize.count"
          />
        </div>
      </div>
      <div class="flex flex-col gap-1 mr-2">
        <div class="tooltip tooltip-left" :data-tip="t('tooltip.edit')">
          <div class="cursor-pointer hover:text-blue-400" @click="addTemporaryPrize">
            <svg-icon name="edit" />
          </div>
        </div>
        <div class="tooltip tooltip-left" :data-tip="t('tooltip.delete')">
          <div class="cursor-pointer hover:text-blue-400" @click="deleteTemporaryPrize">
            <svg-icon name="delete" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
