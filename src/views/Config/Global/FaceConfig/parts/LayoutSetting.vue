<script setup lang='ts'>
import { useI18n } from 'vue-i18n'

interface Props {
    resetPersonLayout: () => void
    isRowCountChange: number
}
defineProps<Props>()

const { t } = useI18n()
const formErr = defineModel<{ rowCount: string }>('formErr', { required: true })
const formData = defineModel<{ rowCount: number }>('formData', { required: true })
const cardSizeValue = defineModel<{ width: number, height: number }>('cardSizeValue', { required: true })
const isShowPrizeListValue = defineModel<boolean>('isShowPrizeListValue', { required: true })
const isShowIdValue = defineModel<boolean>('isShowIdValue', { required: false })
const isShowDeptValue = defineModel<boolean>('isShowDeptValue', { required: false })
const isShowPosValue = defineModel<boolean>('isShowPosValue', { required: false })
const prizeRibbonTopValue = defineModel<number>('prizeRibbonTopValue', { required: false })
const sceneTopOffsetValue = defineModel<number>('sceneTopOffsetValue', { required: false })
</script>

<template>
  <fieldset class="p-4 border text-setting fieldset bg-base-200 border-base-300 rounded-box w-xs pb-10">
    <legend class="fieldset-legend">
      {{ t('table.layoutSetting') }}
    </legend>
    <label class="flex flex-row items-center form-control">
      <div class="">
        <div class="label">
          <span class="label-text">{{ t('table.columnNumber') }}</span>
          <div class="help">
            <span v-if="formErr.rowCount" class="text-xs text-red-400 help-text">
              {{ formErr.rowCount }}
            </span>
          </div>
        </div>
      </div>
    </label>
    <div class="join">
      <input
        v-model="formData.rowCount" type="number" placeholder="Type here"
        class="w-full input input-bordered join-item"
      >
      <div class="tooltip join-item" :data-tip="t('tooltip.resetLayout')">
        <button class="btn btn-neutral w-30 join-item" :disabled="isRowCountChange !== 1" @click="resetPersonLayout">
          <span>{{ t('button.setLayout') }}</span>
          <span v-show="isRowCountChange === 2" class="loading loading-ring loading-md" />
        </button>
      </div>
    </div>

    <label class="flex flex-row w-full max-w-xs gap-10 form-control">
      <div>
        <div class="label">
          <span class="label-text">{{ t('table.cardWidth') }}</span>
        </div>
        <input
          v-model="cardSizeValue.width" type="number" placeholder="Type here"
          class="w-full max-w-xs input input-bordered"
        >
      </div>
      <div>
        <div class="label">
          <span class="label-text">{{ t('table.cardHeight') }}</span>
        </div>
        <input
          v-model="cardSizeValue.height" type="number" placeholder="Type here"
          class="w-full max-w-xs input input-bordered"
        >
      </div>
    </label>
    <div class="flex items-center justify-between w-full max-w-xs gap-2 mb-3 form-control">
      <div class="label">
        <span class="label-text">{{ t('table.alwaysDisplay') }}</span>
      </div>
      <input
        type="checkbox" :checked="isShowPrizeListValue" class="border-solid checkbox checkbox-secondary border"
        @change="isShowPrizeListValue = !isShowPrizeListValue"
      >
    </div>
    <div class="flex items-center justify-between w-full max-w-xs gap-2 mb-3 form-control">
      <div class="label">
        <span class="label-text">工号显示</span>
      </div>
      <input
        type="checkbox" :checked="isShowIdValue" class="border-solid checkbox checkbox-secondary border"
        @change="isShowIdValue = !isShowIdValue"
      >
    </div>
    <div class="flex items-center justify-between w-full max-w-xs gap-2 mb-3 form-control">
      <div class="label">
        <span class="label-text">部门显示</span>
      </div>
      <input
        type="checkbox" :checked="isShowDeptValue" class="border-solid checkbox checkbox-secondary border"
        @change="isShowDeptValue = !isShowDeptValue"
      >
    </div>
    <div class="flex items-center justify-between w-full max-w-xs gap-2 mb-3 form-control">
      <div class="label">
        <span class="label-text">职位显示</span>
      </div>
      <input
        type="checkbox" :checked="isShowPosValue" class="border-solid checkbox checkbox-secondary border"
        @change="isShowPosValue = !isShowPosValue"
      >
    </div>
    <div class="divider">位置调整</div>
    <label class="w-full max-w-xs form-control">
      <div class="label">
        <span class="label-text">全场展示奖项 Top 偏移</span>
      </div>
      <input
        v-model="prizeRibbonTopValue" type="number" placeholder="Enter Top offset (e.g. 80)"
        class="w-full max-w-xs input input-bordered"
      >
    </label>
    <label class="w-full max-w-xs form-control mt-4">
      <div class="label">
        <span class="label-text">主场景 3D 垂直偏移</span>
      </div>
      <input
        v-model="sceneTopOffsetValue" type="number" placeholder="Enter Y offset (e.g. 800)"
        class="w-full max-w-xs input input-bordered"
      >
      <div class="label">
        <span class="text-xs opacity-50">控制球体和网格布局的上下位置</span>
      </div>
    </label>
  </fieldset>
</template>

<style scoped>

</style>
