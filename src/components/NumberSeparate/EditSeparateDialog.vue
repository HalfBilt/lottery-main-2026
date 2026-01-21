<script setup lang='ts'>
import type { Separate } from '@/types/storeType'
import { onMounted, ref, toRefs, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
    totalNumber: {
        type: Number,
        default: 0,
    },
    separatedNumber: {
        type: Array<Separate>,
        default: [],
    },
})
const emits = defineEmits(['submitData'])
const { t } = useI18n()
const separatedNumberRef = ref()
const { separatedNumber, totalNumber } = toRefs(props)
const scaleList = ref<number[]>([])
function editScale(item: number) {
    if (item === totalNumber.value) {
        return
    }
    if (scaleList.value.includes(item)) {
        const index = scaleList.value.indexOf(item)
        scaleList.value.splice(index, 1)
        separatedNumber.value.splice(index, 1)
    }
    else {
        scaleList.value.push(item)
        scaleList.value.sort((a, b) => a - b)
    }
}
function clearData() {
    emits('submitData', separatedNumber.value)
    separatedNumberRef.value.close()
}
watch(scaleList, (val: number[]) => {
    separatedNumber.value.length = 0
    for (let i = 1; i < scaleList.value.length; i++) {
        separatedNumber.value[i - 1] = {
            id: i.toString(),
            count: val[i] - val[i - 1],
            isUsedCount: 0,
        }
    }
}, { deep: true })

watch(totalNumber, (val) => {
    if (val <= 0) {
        return
    }
    separatedNumberRef.value.showModal()
    // scaleList.value = [0, val]
    scaleList.value = Array.from({ length: separatedNumber.value.length + 1 }).fill(totalNumber.value) as number[]
    for (let i = separatedNumber.value.length - 1; i >= 0; i--) {
        scaleList.value[i] = scaleList.value[i + 1] - separatedNumber.value[i].count
    }
    if (scaleList.value[0] !== 0) {
        scaleList.value.unshift(0)
    }
})
onMounted(() => {
    // 阻止esc事件
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            e.preventDefault()
        }
    })
})
</script>

<template>
  <dialog id="my_modal_1" ref="separatedNumberRef" class="z-50 overflow-hidden border-none modal">
    <div class="overflow-hidden modal-box">
      <h3 class="pb-6 text-lg font-bold">
        {{ t('dialog.titleTip') }}
      </h3>
      <p class="pb-8">
        {{ t('dialog.dialogSingleDrawLimit') }}
      </p>
      <div class="relative px-6 py-10 my-4 bg-gray-800/30 rounded-2xl border border-white/5">
        <!-- 水平主轨道 -->
        <div class="absolute left-6 right-6 top-1/2 h-[2px] bg-white/10 -translate-y-1/2 rounded-full"></div>
        
        <div class="relative flex justify-between items-center h-12 select-none">
          <div
            v-for="item in props.totalNumber" :key="item"
            class="relative flex flex-col items-center flex-1 group"
          >
            <!-- 刻度标签：仅显示5的倍数或首尾，避免拥挤 -->
            <div
              v-if="item % 5 === 0 || item === 1 || item === props.totalNumber"
              class="absolute -top-8 text-[10px] font-medium transition-all duration-300 group-hover:text-yellow-500 group-hover:scale-125"
              :class="scaleList.includes(item) ? 'text-red-400 font-bold' : 'text-gray-500'"
            >
              {{ item }}
            </div>

            <!-- 刻度线 -->
            <div 
              class="w-[2px] transition-all duration-300 cursor-pointer hover:bg-yellow-500/50"
              :class="[
                scaleList.includes(item) ? 'h-8 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] z-10' : 'h-3 bg-white/20',
                item % 5 === 0 ? 'h-5 bg-white/40' : ''
              ]"
              @click="editScale(item)"
            ></div>
            
            <!-- 悬停交互热区 -->
            <div class="absolute inset-y-0 w-full cursor-pointer z-0" @click="editScale(item)"></div>
          </div>
        </div>
        
        <!-- 底部提示 -->
        <div class="mt-6 text-center text-[10px] text-gray-500 italic">
          {{ t('tooltip.leftClick') }}
        </div>
      </div>
      <div class="modal-action">
        <form method="dialog">
          <!-- if there is a button in form, it will close the modal -->
          <button class="btn" @click="clearData">
            {{ t('button.close') }}
          </button>
        </form>
      </div>
    </div>
  </dialog>
</template>

<style lang='scss' scoped></style>
