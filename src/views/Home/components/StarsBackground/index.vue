<script setup lang='ts'>
import { useElementSize } from '@vueuse/core'
import localforage from 'localforage'
import Sparticles from 'sparticles'
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
    homeBackground: {
        type: Object,
        default: () => ({
            id: '',
            name: '',
            url: '',
        }),
    },
})
const imageDbStore = localforage.createInstance({
    name: 'imgStore',
})
const imgUrl = ref('')
const starRef = ref()

const { width, height } = useElementSize(starRef)
const options = ref({ shape: 'star', parallax: 1.2, rotate: true, twinkle: true, speed: 10, count: 200 })
function addSparticles(node: any, width: number, height: number) {
    const sparticleInstance = new Sparticles(node, options.value, width, height)
    return sparticleInstance
}
// 页面大小改变时
function listenWindowSize() {
    window.addEventListener('resize', () => {
        if (width.value && height.value) {
            addSparticles(starRef.value, width.value, height.value)
        }
    })
}

async function getImageStoreItem(item: any): Promise<string> {
    if (!item || !item.url) return ''
    
    let image = ''
    if (item.url === 'Storage') {
        const key = item.id
        const imageData = await imageDbStore.getItem(key) as any
        if (imageData && imageData.data) {
            image = URL.createObjectURL(imageData.data)
        }
    }
    else {
        // 直接使用 URL。对于在 public/ 目录下的资源，如 /backimage.jpg，浏览器能直接解析
        // 添加 base 路径确保在不同部署环境下正常
        // 强力兜底逻辑：针对特定 ID 直接返回正确路径，忽略 metadata 中的错误
        if (item.id === 'festive_cny') {
            image = '/cny_background.png'
        } else if (item.id === 'festive_anniversary') {
             image = '/anniversary_background.png'
        } else if (item.id === '5' || item.id === 'default_tech_blue') { 
             // 兼容默认ID
             image = '/backimage.jpg'
        } else {
            // 常规解析逻辑
            const baseUrl = import.meta.env.BASE_URL || '/'
            const cleanUrl = item.url.startsWith('/') ? item.url.substring(1) : item.url
            // 防呆处理：避免出现 // 
            if (baseUrl.endsWith('/')) {
                 image = `${baseUrl}${cleanUrl}`
            } else {
                 image = `${baseUrl}/${cleanUrl}`
            }
        }
        console.log('Background Image Resolved:', { original: item.url, final: image })
    }

    return image
}

watch(() => props.homeBackground, (newVal) => {
    getImageStoreItem(newVal).then((image) => {
        imgUrl.value = image
    })
}, { deep: true, immediate: true })

onMounted(() => {
    addSparticles(starRef.value, width.value, height.value)
    listenWindowSize()
})

onUnmounted(() => {
    window.removeEventListener('resize', listenWindowSize)
})
</script>

<template>
    <div v-if="homeBackground.url" class="home-background fixed inset-0 overflow-hidden pointer-events-none z-[1] bg-black">
        <div class="bg-mask">
            <img :src="imgUrl" class="w-full h-full object-cover" style="filter: brightness(0.6);" alt="">
        </div>
        <!-- 动态星云叠加层 -->
        <div class="absolute inset-0 z-[2] pointer-events-none nebula-overlay"></div>
        <!-- 渐变遮罩增强深度感 -->
        <div class="absolute inset-0 z-[3] pointer-events-none vignette-overlay"></div>
    </div>
    <div v-else ref="starRef" class="w-full h-full fixed inset-0 overflow-hidden bg-black z-[1] pointer-events-none" />
</template>

<style scoped lang="scss">
.home-background {
    /* background: radial-gradient(circle at center, #1a1a2e 0%, #16213e 50%, #0f3460 100%); */
    background: #000;
}

.bg-mask {
    position: relative;
    width: 100%;
    height: 100%;
    z-index: 1;
}

.nebula-overlay {
    background: 
        radial-gradient(circle at 20% 30%, rgba(138, 43, 226, 0.15) 0%, transparent 40%),
        radial-gradient(circle at 80% 70%, rgba(255, 215, 0, 0.1) 0%, transparent 40%),
        radial-gradient(circle at 50% 50%, rgba(0, 191, 255, 0.1) 0%, transparent 60%);
    opacity: 0.4;
    filter: blur(40px);
    animation: nebula-drift 20s ease-in-out infinite alternate;
}

.vignette-overlay {
    background: radial-gradient(circle at center, transparent 30%, rgba(0, 0, 0, 0.4) 70%, rgba(0, 0, 0, 0.8) 100%);
}

@keyframes nebula-drift {
    0% { transform: scale(1) translate(0, 0); }
    100% { transform: scale(1.1) translate(2%, 2%); }
}

.bg-mask::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 50%, rgba(0,0,0,0.6) 100%);
    pointer-events: none;
    z-index: 2;
}
</style>