<script setup lang="ts">
import { storeToRefs } from 'pinia'
import useStore from '@/store'
import HeaderTitle from './components/HeaderTitle/index.vue'
import OptionButton from './components/OptionsButton/index.vue'
import PrizeList from './components/PrizeList/index.vue'
import StarsBackground from './components/StarsBackground/index.vue'
import { LotteryStatus } from './type'
import { useViewModel } from './useViewModel'
import 'vue-toast-notification/dist/theme-sugar.css'

const viewModel = useViewModel()
const { 
    setDefaultPersonList, 
    tableData, 
    currentStatus, 
    enterLottery, 
    stopLottery, 
    containerRef, 
    startLottery, 
    continueLottery, 
    quitLottery, 
    confirmLotteryResult,
    redrawLottery,
    showConfirmDialog,
    pendingLotteryResults,
    isInitialDone, 
    titleFont, 
    titleFontSyncGlobal,
    showAnniversary,
    anniversaryText,
    currentPrize,
    prizeRibbonFontSize,
    prizeRibbonTop,
    sceneTopOffset
} = viewModel
const globalConfig = useStore().globalConfig

const { getTopTitle: topTitle, getTextColor: textColor, getTextSize: textSize, getBackground: homeBackground } = storeToRefs(globalConfig)
</script>

<template>
  <HeaderTitle
    :table-data="tableData"
    :text-size="textSize"
    :text-color="textColor"
    :top-title="topTitle"
    :set-default-person-list="setDefaultPersonList"
    :is-initial-done="isInitialDone"
    :title-font="titleFont"
    :title-font-sync-global="titleFontSyncGlobal"
    :show-anniversary="showAnniversary"
    :anniversary-text="anniversaryText"
    style="z-index: 2;"
  />
  <StarsBackground :home-background="homeBackground" />
  <div id="container" ref="containerRef" class="3dContainer">
    <OptionButton
      :current-status="currentStatus"
      :table-data="tableData"
      :enter-lottery="enterLottery"
      :start-lottery="startLottery"
      :stop-lottery="stopLottery"
      :continue-lottery="continueLottery"
      :quit-lottery="quitLottery"
      style="z-index: 100;"
    />

  </div>

  <!-- 当前奖项显示丝带 -->
  <Transition 
    enter-active-class="transition duration-700 ease-out" 
    enter-from-class="opacity-0 -translate-y-10" 
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-500 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 -translate-y-10"
  >
    <div 
      v-if="[LotteryStatus.ready, LotteryStatus.running, LotteryStatus.end].includes(currentStatus) && currentPrize"
      class="fixed left-1/2 -translate-x-1/2 z-[101] pointer-events-none w-full flex justify-center"
      :style="{ top: `${prizeRibbonTop}px` }"
    >
      <div class="relative px-20 py-3 bg-gradient-to-r from-transparent via-yellow-600/20 to-transparent backdrop-blur-sm border-y border-yellow-500/10">
        <div class="flex flex-col items-center">
          <div class="flex items-center gap-4 mb-1">
            <span class="h-[1px] w-16 bg-gradient-to-r from-transparent to-yellow-500/50"></span>
            <span class="text-yellow-500 font-bold tracking-[0.4em] uppercase text-xs opacity-80">正在抽取</span>
            <span class="h-[1px] w-16 bg-gradient-to-l from-transparent to-yellow-500/50"></span>
          </div>
          <h2 
            class="font-black text-white drop-shadow-[0_0_20px_rgba(234,179,8,0.7)] tracking-widest whitespace-nowrap"
            :style="{ fontSize: `${prizeRibbonFontSize}px`, lineHeight: '1.2' }"
          >
            {{ currentPrize.name }}
          </h2>
          <div v-if="currentPrize.desc" class="mt-3 text-yellow-100/60 font-medium tracking-[0.2em] italic" :style="{ fontSize: `${Math.max(12, prizeRibbonFontSize * 0.4)}px` }">
            {{ currentPrize.desc }}
          </div>
        </div>
        
        <!-- 装饰性光亮点 -->
        <div class="absolute top-0 left-1/4 w-1 h-1 bg-yellow-400 rounded-full blur-[1px] animate-pulse"></div>
        <div class="absolute top-0 right-1/4 w-1 h-1 bg-yellow-400 rounded-full blur-[1px] animate-pulse"></div>
        <div class="absolute bottom-0 left-1/3 w-1.5 h-1.5 bg-yellow-400 rounded-full blur-[1px] animate-pulse delay-700"></div>
        <div class="absolute bottom-0 right-1/3 w-1.5 h-1.5 bg-yellow-400 rounded-full blur-[1px] animate-pulse delay-700"></div>
      </div>
    </div>
  </Transition>

  <!-- 抽奖结果确认对话框 -->
  <Transition enter-active-class="transition duration-300 ease-out" enter-from-class="opacity-0 scale-95" enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in" leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
    <div
      v-if="showConfirmDialog"
      class="fixed inset-0 flex items-center justify-center backdrop-blur-sm"
      style="z-index: 9999; background-color: rgba(0, 0, 0, 0.4);"
    >
      <div 
        class="relative p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-lg w-full text-center border overflow-hidden rounded-[2rem]"
        style="background: rgba(15, 15, 20, 0.85); backdrop-filter: blur(20px); border-color: rgba(234, 179, 8, 0.2);"
      >
        <!-- 背景金色流光 -->
        <div class="absolute -top-24 -left-24 w-48 h-48 bg-yellow-500/10 rounded-full blur-[80px]"></div>
        <div class="absolute -bottom-24 -right-24 w-48 h-48 bg-yellow-500/10 rounded-full blur-[80px]"></div>

        <div class="relative z-10">
          <h2 class="text-3xl font-black mb-6 tracking-[0.15em] text-white">
            确认<span class="text-yellow-500">抽奖结果</span>
          </h2>
          
          <div class="bg-black/40 rounded-2xl p-6 mb-8 border border-white/5 shadow-inner">
            <p class="text-xl mb-4 text-white/90 font-medium">
              恭喜获得 <span class="text-yellow-500 font-extrabold text-3xl mx-1 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]">{{ currentPrize?.name }}</span>
            </p>
            <div class="flex flex-wrap gap-2 justify-center max-h-48 overflow-y-auto custom-scrollbar p-2">
              <div 
                v-for="person in pendingLotteryResults" 
                :key="person.id"
                class="px-3 py-1 bg-white/10 rounded-lg text-white/80 text-sm border border-white/5"
              >
                {{ person.name }}
              </div>
            </div>
            <p class="text-sm text-gray-400 mt-4 letter-spacing-1">本次抽取 {{ pendingLotteryResults.length }} 人，请核对名单无误后点击确认</p>
          </div>
          
          <div class="flex gap-6 justify-center">
            <button
              class="relative group overflow-hidden px-10 py-4 bg-yellow-600/90 text-white rounded-xl hover:bg-yellow-500 font-bold text-xl transition-all duration-300 shadow-[0_0_20px_rgba(202,138,4,0.3)] hover:shadow-[0_0_30px_rgba(234,179,8,0.5)] hover:-translate-y-1"
              @click="confirmLotteryResult"
              autofocus
            >
              <span class="relative z-20 flex items-center gap-2">
                <span class="text-2xl">✓</span> 确认保存
              </span>
              <div class="absolute inset-0 bg-gradient-to-r from-yellow-400/0 via-white/30 to-yellow-400/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            </button>
            <button
              class="px-10 py-4 bg-white/5 text-white/80 rounded-xl border border-white/10 hover:bg-white/10 hover:text-white font-bold text-xl transition-all duration-300 backdrop-blur-md"
              @click="redrawLottery"
            >
              <span class="flex items-center gap-2">
                <span class="text-xl">↻</span> 重新抽取
              </span>
            </button>
          </div>
          
          <div class="mt-8 flex items-center justify-center gap-4 opacity-40">
            <span class="h-[1px] w-8 bg-white/20"></span>
            <p class="text-xs text-white uppercase tracking-widest whitespace-nowrap">
              快捷键: ENTER 确认 / ESC 重抽
            </p>
            <span class="h-[1px] w-8 bg-white/20"></span>
          </div>
        </div>
      </div>
    </div>
  </Transition>

  <PrizeList class="absolute left-0 top-0" style="z-index: 3;" />

  <!-- 5周年勋章 -->
  <Transition enter-active-class="transition duration-1000 ease-out" enter-from-class="opacity-0 translate-y-10" enter-to-class="opacity-100 translate-y-0">
    <div v-if="showAnniversary" class="fixed top-6 right-6 z-50 group pointer-events-none">
      <div class="relative flex flex-col items-center justify-center p-5 rounded-full border border-yellow-500/30 bg-black/40 backdrop-blur-xl shadow-[0_0_30px_rgba(234,179,8,0.2)] transition-all duration-700 group-hover:scale-110 group-hover:border-yellow-400 group-hover:shadow-[0_0_40px_rgba(234,179,8,0.4)] overflow-hidden pointer-events-auto cursor-pointer">
        <!-- 内部旋转光晕 -->
        <div class="absolute inset-0 bg-gradient-to-tr from-yellow-500/0 via-yellow-500/10 to-yellow-500/0 animate-[spin_4s_linear_infinite]"></div>
        
        <div class="relative z-10 text-3xl font-black text-yellow-500 flex flex-col items-center leading-none">
          <span class="text-4xl drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">5</span>
          <span class="text-[10px] mt-1 tracking-[0.2em] uppercase opacity-80 font-bold">Anniversary</span>
        </div>

        <div class="absolute inset-[-4px] rounded-full border border-yellow-500/20 animate-[spin_15s_linear_infinite]"></div>
        <div class="absolute inset-[-8px] rounded-full border border-dashed border-yellow-500/10 animate-[spin_25s_linear_infinite_reverse]"></div>
      </div>
      
      <!-- 底部流光提示文字 -->
      <div class="mt-2 text-center overflow-hidden h-6">
        <p class="text-[10px] text-yellow-500/60 tracking-[0.3em] font-medium uppercase animate-pulse">
          Visionary Version
        </p>
      </div>
    </div>
  </Transition>
</template>

<style scoped lang="scss">
[class~="3dContainer"] {
    position: absolute;
    inset: 0;
    z-index: 2;
    background: transparent !important;
}

.custom-scrollbar {
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(234, 179, 8, 0.3);
    border-radius: 10px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(234, 179, 8, 0.5);
  }
}
</style>
