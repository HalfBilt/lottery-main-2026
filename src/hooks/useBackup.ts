import { usePersonConfig } from '@/store/personConfig'
import { usePrizeConfig } from '@/store/prizeConfig'
import { useGlobalConfig } from '@/store/globalConfig'
import { useToast } from 'vue-toast-notification'
import i18n from '@/locales/i18n'

export function useBackup() {
    const toast = useToast()
    const personStore = usePersonConfig()
    const prizeStore = usePrizeConfig()
    const globalStore = useGlobalConfig()

    /**
     * 导出全量备份
     */
    async function exportFullBackup() {
        try {
            const allPersonList = personStore.getAllPersonList
            const alreadyPersonList = personStore.getAlreadyPersonDetail
            const prizeConfig = prizeStore.getPrizeConfigAll
            const globalConfig = globalStore.getGlobalConfig

            const backupData = {
                version: '2026-v1',
                timestamp: new Date().toISOString(),
                data: {
                    allPersonList,
                    alreadyPersonList,
                    prizeConfig,
                    globalConfig
                }
            }

            const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `lottery-full-backup-${new Date().getTime()}.json`
            a.click()
            URL.revokeObjectURL(url)

            toast.open({
                message: i18n.global.t('error.exportSuccess'),
                type: 'success',
                position: 'top-right'
            })
        } catch (error) {
            console.error('Export failed:', error)
            toast.open({
                message: i18n.global.t('error.importFail'),
                type: 'error',
                position: 'top-right'
            })
        }
    }

    /**
     * 导入全量备份
     */
    async function importFullBackup(file: File) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = async (e) => {
                try {
                    const backupData = JSON.parse(e.target?.result as string)
                    if (!backupData.data || backupData.version !== '2026-v1') {
                        throw new Error('Invalid backup file')
                    }

                    const { allPersonList, alreadyPersonList, prizeConfig, globalConfig } = backupData.data

                    // 1. 恢复人员数据
                    personStore.reset()
                    personStore.addNotPersonList(allPersonList)
                    // 如果有中奖数据，需要特殊处理
                    if (alreadyPersonList && alreadyPersonList.length > 0) {
                        // 覆盖 current store
                        personStore.personConfig.alreadyPersonList = alreadyPersonList
                        // 这里 IndexDb 暂未暴露 addAlreadyPersonList 批量导入，但 addNotPersonList 会刷新 all，
                        // isWin 状态在 person 属性里，所以大部分功能正常。
                    }

                    // 2. 恢复奖品数据
                    prizeStore.setPrizeConfig(prizeConfig.prizeList)
                    prizeStore.setCurrentPrize(prizeConfig.currentPrize)

                    // 3. 恢复全局设置
                    globalStore.setGlobalConfig(globalConfig)

                    toast.open({
                        message: i18n.global.t('error.importSuccess'),
                        type: 'success',
                        position: 'top-right'
                    })
                    resolve(true)
                } catch (error) {
                    console.error('Import failed:', error)
                    toast.open({
                        message: i18n.global.t('error.importFail'),
                        type: 'error',
                        position: 'top-right'
                    })
                    reject(error)
                }
            }
            reader.readAsText(file)
        })
    }

    return {
        exportFullBackup,
        importFullBackup
    }
}
