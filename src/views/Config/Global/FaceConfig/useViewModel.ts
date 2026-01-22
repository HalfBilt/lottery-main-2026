import { storeToRefs } from 'pinia'
import { onMounted, ref, watch } from 'vue'
import { z as zod } from 'zod'
import i18n, { languageList } from '@/locales/i18n'
import useStore from '@/store'
import { themeChange } from '@/utils'
import { clearAllDbStore } from '@/utils/localforage'
import { useBackup } from '@/hooks/useBackup'

export function useViewModel() {
    type ValidatePayload = zod.infer<typeof schema>
    const globalConfig = useStore().globalConfig
    const personConfig = useStore().personConfig
    const prizeConfig = useStore().prizeConfig
    const {
        getGlobalConfig: globalConfigData,
        getTopTitle: topTitle,
        getTheme: localTheme,
        getPatterColor: patternColor,
        getPatternList: patternList,
        getCardColor: cardColor,
        getLuckyColor: luckyCardColor,
        getTextColor: textColor,
        getCardSize: cardSize,
        getTextSize: textSize,
        getRowCount: rowCount,
        getIsShowPrizeList: isShowPrizeList,
        getLanguage: userLanguage,
        getBackground: backgroundImage,
        getFont: currentFont,
        getTitleFont: currentTitleFont,
        getTitleFontSyncGlobal: titleFontSyncGlobal,
        getImageList: imageList,
        getIsShowId: isShowId,
        getIsShowDept: isShowDept,
        getIsShowPos: isShowPos,
        getDefiniteTime: definiteTime,
        getWinMusic: isWinMusic,
        getShowAnniversary: showAnniversary,
        getAnniversaryText: anniversaryText,
        getPrizeFontSize: prizeFontSize,
        getPrizeRibbonFontSize: prizeRibbonFontSize,
        getCardPrizeFontSize: cardPrizeFontSize,
        getPrizeRibbonTop: prizeRibbonTop,
        getSceneTopOffset: sceneTopOffset,
    } = storeToRefs(globalConfig)
    const { getAlreadyPersonList: alreadyPersonList, getNotPersonList: notPersonList } = storeToRefs(personConfig)

    const isRowCountChange = ref(0) // 0未改变，1改变,2加载中
    const themeValue = ref(localTheme.value.name)
    const topTitleValue = ref(structuredClone(topTitle.value))
    const cardColorValue = ref(structuredClone(cardColor.value))
    const luckyCardColorValue = ref(structuredClone(luckyCardColor.value))
    const textColorValue = ref(structuredClone(textColor.value))
    const cardSizeValue = ref(structuredClone(cardSize.value))
    const textSizeValue = ref(structuredClone(textSize.value))
    const rowCountValue = ref(structuredClone(rowCount.value))
    const languageValue = ref(structuredClone(userLanguage.value))
    const isShowPrizeListValue = ref(structuredClone(isShowPrizeList.value))
    const isShowIdValue = ref(structuredClone(isShowId.value))
    const isShowDeptValue = ref(structuredClone(isShowDept.value))
    const isShowPosValue = ref(structuredClone(isShowPos.value))
    const patternColorValue = ref(structuredClone(patternColor.value))
    const backgroundImageValue = ref(backgroundImage.value?.id || '')
    const currentFontValue = ref(structuredClone(currentFont.value))
    const currentTitleFontValue = ref(structuredClone(currentTitleFont.value))
    const titleFontSyncGlobalValue = ref(structuredClone(titleFontSyncGlobal.value))
    const definiteTimeValue = ref(structuredClone(definiteTime.value))
    const isWinMusicValue = ref(structuredClone(isWinMusic.value))
    const showAnniversaryValue = ref(structuredClone(showAnniversary.value))
    const anniversaryTextValue = ref(structuredClone(anniversaryText.value))
    const prizeFontSizeValue = ref(structuredClone(prizeFontSize.value))
    const prizeRibbonFontSizeValue = ref(structuredClone(prizeRibbonFontSize.value))
    const cardPrizeFontSizeValue = ref(structuredClone(cardPrizeFontSize.value))
    const prizeRibbonTopValue = ref(structuredClone(prizeRibbonTop.value))
    const sceneTopOffsetValue = ref(structuredClone(sceneTopOffset.value))
    const formData = ref({
        rowCount: rowCountValue,
    })
    const formErr = ref({
        rowCount: '',
    })
    const schema = zod.object({
        rowCount: zod.number({
            error: i18n.global.t('error.require'),
            // required_error: i18n.global.t('error.require'),
            // invalid_type_error: i18n.global.t('error.requireNumber'),
        })
            .min(1, i18n.global.t('error.minNumber1'))
            .max(100, i18n.global.t('error.maxNumber100')),
        // 格式化

    })
    const payload: ValidatePayload = {
        rowCount: formData.value.rowCount,
    }
    function parseSchema(props: ValidatePayload) {
        return schema.parseAsync(props)
    }

    function resetPersonLayout() {
        isRowCountChange.value = 2
        setTimeout(() => {
            const alreadyLen = alreadyPersonList.value.length
            const notLen = notPersonList.value.length
            if (alreadyLen <= 0 && notLen <= 0) {
                return
            }
            const allPersonList = alreadyPersonList.value.concat(notPersonList.value)
            const newAlreadyPersonList = allPersonList.slice(0, alreadyLen)
            const newNotPersonList = allPersonList.slice(alreadyLen, notLen + alreadyLen)
            personConfig.deleteAllPerson()
            personConfig.addNotPersonList(newNotPersonList)
            personConfig.addAlreadyPersonList(newAlreadyPersonList, null)

            isRowCountChange.value = 0
        }, 1000)
    }

    function clearPattern() {
        globalConfig.setPatternList([] as number[])
    }
    function resetPattern() {
        globalConfig.resetPatternList()
    }

    function resetData() {
        globalConfig.reset()
        personConfig.reset()
        prizeConfig.resetDefault()
        //   删除所有indexDb
        clearAllDbStore()
        // 刷新页面
        window.location.reload()
    }

    const { exportFullBackup, importFullBackup } = useBackup()

    function exportAllConfigData() {
        exportFullBackup()
    }
    async function importAllConfigData(data: any) {
        // 由于 UploadDialog 返回的是解析后的对象，我们需要将其转回 File 对象或修改 importFullBackup 接收数据
        // 直接在此处通过 globalConfig 层面处理一部分，或者修改 useBackup 支持对象导入
        globalConfig.setGlobalConfig(data)
        window.location.reload()
    }

    async function handleFullImport(data: any) {
        // 此处逻辑由 UploadDialog 触发，data 是解析后的 JSON 对象
        if (data && data.data) {
            const { allPersonList, alreadyPersonList, prizeConfig: prizeData, globalConfig: globalData } = data.data

            // 1. 恢复人员数据 (包括已中奖状态)
            if (allPersonList) {
                personConfig.reset() // 重置所有人员数据（包括 IndexDB）
                personConfig.addNotPersonList(allPersonList)
                // 如果 backup 中存在 alreadyPersonList，也需要恢复
                if (alreadyPersonList && alreadyPersonList.length > 0) {
                    personConfig.personConfig.alreadyPersonList = alreadyPersonList
                    // 注意：addNotPersonList 只保存了 allPersonList 到 IndexDB
                    // actually personConfig.personConfig.alreadyPersonList 是内存状态
                    // 在 store 中并没有直接批量写入 alreadyPersonList DB 的 Action
                    // 但由于 isWin 状态在 allPersonItem 中，基本查询正常
                }
                // 强制同步到数据库
                personConfig.saveToDb()
            }

            // 2. 恢复奖品数据
            if (prizeData) {
                prizeConfig.setPrizeConfig(prizeData.prizeList)
                prizeConfig.setCurrentPrize(prizeData.currentPrize)
            }

            // 3. 恢复全局设置
            if (globalData) {
                globalConfig.setGlobalConfig(globalData)
            }

            window.location.reload()
        }
    }

    watch(() => formData.value.rowCount, () => {
        payload.rowCount = formData.value.rowCount
        parseSchema(payload).then((res) => {
            if (res.rowCount) {
                isRowCountChange.value = 1
                globalConfig.setRowCount(res.rowCount)
            }
        }).catch((err) => {
            formErr.value.rowCount = err.issues[0].message
        })
    })

    watch(topTitleValue, (val) => {
        globalConfig.setTopTitle(val)
    })
    watch(themeValue, (val: any) => {
        globalConfig.setTheme({ name: val })
        themeChange(val)
    }, { deep: true })

    watch(cardColorValue, (val: string) => {
        globalConfig.setCardColor(val)
    }, { deep: true })
    watch(luckyCardColorValue, (val: string) => {
        globalConfig.setLuckyCardColor(val)
    }, { deep: true })
    watch(patternColorValue, (val: string) => {
        globalConfig.setPatterColor(val)
    })
    watch(textColorValue, (val: string) => {
        globalConfig.setTextColor(val)
    }, { deep: true })

    watch(cardSizeValue, (val: { width: number, height: number }) => {
        globalConfig.setCardSize(val)
    }, { deep: true })

    watch(isShowPrizeListValue, () => {
        globalConfig.setIsShowPrizeList(isShowPrizeListValue.value)
    })
    watch(backgroundImageValue, (val) => {
        const selectedImage = imageList.value.find(item => item.id === val)
        if (selectedImage) {
            globalConfig.setBackground(selectedImage)
        } else if (val === '') {
            globalConfig.setBackground({ name: '❌', url: '', id: '' })
        }
    })
    watch(currentFontValue, (val) => {
        globalConfig.setFont(val)
        document.documentElement.style.setProperty('--app-font-family', `"${val}", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
    })
    watch(currentTitleFontValue, (val) => {
        globalConfig.setTitleFont(val)
    })
    watch(titleFontSyncGlobalValue, (val) => {
        globalConfig.setTitleFontSyncGlobal(val)
    })
    watch(languageValue, (val: string) => {
        globalConfig.setLanguage(val)
    })

    watch(isShowIdValue, () => {
        globalConfig.setIsShowId(isShowIdValue.value)
    })
    watch(isShowDeptValue, () => {
        globalConfig.setIsShowDept(isShowDeptValue.value)
    })
    watch(isShowPosValue, () => {
        globalConfig.setIsShowPos(isShowPosValue.value)
    })
    watch(definiteTimeValue, () => {
        globalConfig.setDefiniteTime(definiteTimeValue.value)
    })
    watch(isWinMusicValue, () => {
        globalConfig.setIsPlayWinMusic(isWinMusicValue.value)
    })
    watch(showAnniversaryValue, () => {
        globalConfig.setShowAnniversary(showAnniversaryValue.value)
    })
    watch(anniversaryTextValue, () => {
        globalConfig.setAnniversaryText(anniversaryTextValue.value)
    })
    watch(prizeFontSizeValue, (val: number) => {
        globalConfig.setPrizeFontSize(val)
    })
    watch(prizeRibbonFontSizeValue, (val: number) => {
        globalConfig.setPrizeRibbonFontSize(val)
    })
    watch(cardPrizeFontSizeValue, (val: number) => {
        globalConfig.setCardPrizeFontSize(val)
    })
    watch(prizeRibbonTopValue, (val: number) => {
        globalConfig.setPrizeRibbonTop(val)
    })
    watch(sceneTopOffsetValue, (val: number) => {
        globalConfig.setSceneTopOffset(val)
    })
    watch(textSizeValue, (val: number) => {
        globalConfig.setTextSize(val)
    })
    onMounted(() => {
        // 强制清除旧的持久化配置，解决由于用户之前删除图片导致的数据错乱
        const hasCleared = localStorage.getItem('hasClearedGlobalConfigV2')
        if (!hasCleared) {
            localStorage.removeItem('globalConfig')
            localStorage.setItem('hasClearedGlobalConfigV2', 'true')
            window.location.reload()
            return
        }
        globalConfig.syncDefaultImages()
    })
    return {
        resetData,
        topTitleValue,
        languageValue,
        textSizeValue,
        currentFontValue,
        currentTitleFontValue,
        titleFontSyncGlobalValue,
        languageList,
        formErr,
        formData,
        cardSizeValue,
        isShowPrizeListValue,
        isShowIdValue,
        isShowDeptValue,
        isShowPosValue,
        resetPersonLayout,
        isRowCountChange,
        themeValue,
        backgroundImageValue,
        cardColorValue,
        luckyCardColorValue,
        textColorValue,
        patternColorValue,
        imageList,
        rowCount,
        cardColor,
        patternColor,
        patternList,
        clearPattern,
        resetPattern,
        exportAllConfigData,
        importAllConfigData,
        handleFullImport,
        definiteTimeValue,
        isWinMusicValue,
        showAnniversaryValue,
        anniversaryTextValue,
        prizeFontSizeValue,
        prizeRibbonFontSizeValue,
        cardPrizeFontSizeValue,
        prizeRibbonTopValue,
        sceneTopOffsetValue,
    }
}
