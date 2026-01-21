<script setup lang='ts'>
import type { IPrizeConfig } from '@/types/storeType'
import { ref, watch } from 'vue'
import { useGsap } from './useGsap'

const props = defineProps<{
    isMobile: boolean
    localPrizeList: IPrizeConfig[]
    currentPrize: IPrizeConfig
    temporaryPrizeShow: boolean
    addTemporaryPrize: () => void
    prizeFontSize: number
    selectPrizeForDraw: (item: IPrizeConfig) => void
}>()

const prizeShow = defineModel<boolean>('prizeShow')
const scrollContainerRef = ref<any>(null)
const ulContainerRef = ref<any>(null)
const isScroll = ref(false)
const liRefs = ref([])

const {
    showUpButton,
    showDownButton,
    handleScroll,
} = useGsap(scrollContainerRef, liRefs, isScroll, prizeShow, props.temporaryPrizeShow)

// 获取ulContainerRef的高度（使用scrollHeight获取实际内容高度）
function getUlContainerHeight() {
    if (ulContainerRef.value) {
        // 使用scrollHeight获取实际内容高度，而不是offsetHeight（显示高度）
        return ulContainerRef.value.scrollHeight
    }
    return 0
}
// 获取scrollContainerRef的高度
function getScrollContainerHeight() {
    if (scrollContainerRef.value) {
        return scrollContainerRef.value.offsetHeight
    }
    return 0
}

function getIsScroll() {
    const ulHeight = getUlContainerHeight()
    // 动态计算最大高度，使用视口高度的 70%，避免在小屏幕上被截断
    const maxVisibleHeight = window.innerHeight * 0.7
    
    if (ulHeight > maxVisibleHeight) {
        // 如果内容高度超过阈值，启用滚动并固定容器高度
        isScroll.value = true
        if (scrollContainerRef.value) {
            scrollContainerRef.value.style.height = `${maxVisibleHeight}px`
        }
    }
    else {
        // 内容较少时，高度自适应
        isScroll.value = false
        if (scrollContainerRef.value) {
            scrollContainerRef.value.style.height = 'auto'
            scrollContainerRef.value.style.maxHeight = `${maxVisibleHeight}px`
        }
    }
}

watch ([prizeShow, () => props.temporaryPrizeShow, () => props.localPrizeList], (val) => {
    if (!val[0]) {
        return
    }
    setTimeout (() => {
        getIsScroll()
    }, 0)
}, { immediate: true })
</script>

<template>
  <transition name="prize-list" class="h-full" :appear="true">
    <div v-show="prizeShow && !isMobile && !temporaryPrizeShow" class="flex items-center h-full relative ">
      <div v-if="isScroll" class="w-full h-16 flex justify-center scroll-button scroll-button-up absolute top-0 z-50">
        <SvgIcon v-show="showUpButton" name="chevron-up" size="64px" class="text-gray-200/80 cursor-pointer" @click="handleScroll(-150)" />
      </div>
      <div ref="scrollContainerRef" :class="isScroll ? (showDownButton ? 'scroll-container' : 'scroll-container-end') : 'no-scroll'" class="overflow-y-auto overflow-x-hidden scroll-smooth hide-scrollbar z-20">
          <transition-group name="prize-item" tag="ul" ref="ulContainerRef" class="flex flex-col gap-4 p-4 pb-24">
            <li
              v-for="item in localPrizeList"
              ref="liRefs" :key="item.id"
              :class="currentPrize.id === item.id ? 'current-prize' : ''"
              class="transition-all duration-500 hover:-translate-x-2 cursor-pointer"
              @click="selectPrizeForDraw(item)"
            >
              <div
                v-if="item.isShow"
                class="relative flex flex-col items-start justify-center w-64 min-h-24 h-auto px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.3)] card bg-gray-900/60 backdrop-blur-xl border border-white/10 hover:border-yellow-500/30 transition-all duration-300 rounded-xl overflow-hidden group/card"
              >
                <div
                  v-if="item.isUsed"
                  class="absolute z-50 w-full left-0 h-full bg-black/60 item-mask rounded-xl flex items-center justify-center"
                >
                   <span class="text-gray-400 font-bold text-sm tracking-widest uppercase">已抽完</span>
                </div>
              
              <div class="w-full flex items-center justify-between mb-2">
                <div class="tooltip tooltip-right flex-1" :data-tip="item.name">
                  <h2
                    class="font-bold m-0 leading-relaxed text-yellow-500/90 tracking-wide break-words whitespace-normal text-left transition-all duration-300"
                    :style="{ fontSize: `${prizeFontSize}px` }"
                  >
                    {{ item.name }}
                  </h2>
                </div>
              </div>

              <div class="w-full relative h-5 mt-auto flex items-center">
                <progress
                  class="w-full h-full progress bg-white/10 progress-warning rounded-full transition-all duration-500" 
                  :value="item.isUsedCount"
                  :max="item.count"
                />
                <span
                  class="absolute inset-0 flex items-center justify-center font-black text-white/90 drop-shadow-md transition-all duration-300"
                  :style="{ fontSize: `${Math.max(10, prizeFontSize - 4)}px` }"
                >
                  {{ item.isUsedCount }} / {{ item.count }}
                </span>
              </div>
            </div>
          </li>
        </transition-group>
        <div v-if="isScroll" class="h-24" />
      </div>
      <div v-if="isScroll" class="w-full h-16 flex justify-center scroll-button scroll-button-down absolute bottom-0 z-50">
        <SvgIcon v-show="showDownButton" name="chevron-down" size="64px" class="text-gray-200/80 cursor-pointer" @click="handleScroll(150)" />
      </div>
    </div>
  </transition>
</template>

<style scoped lang="scss">
@use "./index.scss";
</style>
