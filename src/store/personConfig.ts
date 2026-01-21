import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import dayjs from 'dayjs'
import { defineStore } from 'pinia'
import { v4 as uuidv4 } from 'uuid'
import { computed, ref, toRaw } from 'vue'
import { IndexDb } from '@/utils/dexie'
import { defaultPersonList } from './data'
import { usePrizeConfig } from './prizeConfig'

// 获取IPersonConfig的key组成数组
export const personListKey = Object.keys(defaultPersonList[0] || [])
export const usePersonConfig = defineStore('person', () => {
    const personDb = new IndexDb('person', ['allPersonList', 'alreadyPersonList'], 1, ['createTime'])
    // NOTE: state
    const personConfig = ref({
        allPersonList: [] as IPersonConfig[],
        alreadyPersonList: [] as IPersonConfig[],
    })
    personDb.getDataSortedByDateTime('allPersonList', 'createTime').then((data) => {
        personConfig.value.allPersonList = data
    })
    personDb.getAllData('alreadyPersonList').then((data) => {
        personConfig.value.alreadyPersonList = data
    })

    // NOTE: getter
    // 获取全部配置
    const getPersonConfig = computed(() => personConfig.value)
    // 获取全部人员列表
    const getAllPersonList = computed(() => {
        // 按 uid 排序，方便查找
        return [...personConfig.value.allPersonList].sort((a, b) => {
            const uidA = typeof a.uid === 'string' ? parseInt(a.uid) || 0 : a.uid
            const uidB = typeof b.uid === 'string' ? parseInt(b.uid) || 0 : b.uid
            return uidA - uidB
        })
    })
    // 获取未获此奖的人员名单 (一个人只能中一个奖，所以排除所有已中奖人员)
    const getNotThisPrizePersonList = computed(() => {
        const data = personConfig.value.allPersonList.filter((item: IPersonConfig) => {
            return !item.isWin // 排除任何已中奖人员
        })

        return data
    })

    // 获取已中奖人员名单
    const getAlreadyPersonList = computed(() => {
        // First, filter the allPersonList for winners
        const filteredList = personConfig.value.allPersonList.filter((item: IPersonConfig) => {
            return item.isWin === true
        })
        // Then, sort the filtered list by uid
        return [...filteredList].sort((a, b) => {
            const uidA = typeof a.uid === 'string' ? parseInt(a.uid) || 0 : a.uid
            const uidB = typeof b.uid === 'string' ? parseInt(b.uid) || 0 : b.uid
            return uidA - uidB
        })
    })
    // 获取中奖人员详情
    const getAlreadyPersonDetail = computed(() => personConfig.value.alreadyPersonList)
    // 获取未中奖人员名单
    const getNotPersonList = computed(() => personConfig.value.allPersonList.filter((item: IPersonConfig) => {
        return item.isWin === false
    }))
    // 获取首轮固定人员总数（仅统计标黄/优先人员，不再包含实习生）
    const getFirstRoundPoolCount = computed(() => {
        return personConfig.value.allPersonList.filter((item: IPersonConfig) => {
            return item.firstRoundPriority === true && !item.isWin
        }).length
    })
    // 获取首轮固定人员总数 (总计，包括已中奖)
    const getFirstRoundPoolTotalCount = computed(() => {
        return personConfig.value.allPersonList.filter((item: IPersonConfig) => {
            return item.firstRoundPriority === true
        }).length
    })
    // NOTE: action
    // 切换首轮优先权
    function toggleFirstRoundPriority(person: IPersonConfig) {
        const index = personConfig.value.allPersonList.findIndex(item => item.id === person.id)
        if (index !== -1) {
            personConfig.value.allPersonList[index].firstRoundPriority = !personConfig.value.allPersonList[index].firstRoundPriority
            personDb.updateData('allPersonList', toRaw(personConfig.value.allPersonList[index]))
        }
    }
    // 切换标记星标/阳光普照资格
    function toggleIsStar(person: IPersonConfig) {
        const index = personConfig.value.allPersonList.findIndex(item => item.id === person.id)
        if (index !== -1) {
            personConfig.value.allPersonList[index].isStar = !personConfig.value.allPersonList[index].isStar
            personDb.updateData('allPersonList', toRaw(personConfig.value.allPersonList[index]))
        }
    }
    // 添加全部未中奖人员
    function addNotPersonList(personList: IPersonConfig[]) {
        if (personList.length <= 0) {
            return
        }
        personList.forEach((item: IPersonConfig) => {
            if (item.firstRoundPriority === undefined) {
                item.firstRoundPriority = false
            }
            if (item.isStar === undefined) {
                item.isStar = false
            }
            personConfig.value.allPersonList.push(item)
        })
        personDb.setAllData('allPersonList', personConfig.value.allPersonList)
    }
    // 强制保存当前数据到数据库
    function saveToDb() {
        personDb.deleteAll('allPersonList')
        personDb.setAllData('allPersonList', toRaw(personConfig.value.allPersonList))
    }
    // 添加数据
    function addOnePerson(person: IPersonConfig[]) {
        if (person.length <= 0) {
            return
        }
        if (person.length > 1) {
            console.warn('只支持添加单个用户')
            return
        }
        person.forEach((item: IPersonConfig) => {
            if (item.firstRoundPriority === undefined) {
                item.firstRoundPriority = false
            }
            personConfig.value.allPersonList.push(item)
            personDb.setData('allPersonList', item)
        })
    }
    // 添加已中奖人员
    function addAlreadyPersonList(personList: IPersonConfig[], prize: IPrizeConfig | null) {
        if (personList.length <= 0) {
            return
        }
        personList.forEach((person: IPersonConfig) => {
            const foundInAll = personConfig.value.allPersonList.find(item => item.id === person.id)
            if (foundInAll && prize != null) {
                // 确保内存中的主列表状态更新
                foundInAll.isWin = true
                foundInAll.prizeName.push(prize.name)
                foundInAll.prizeTime.push(dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'))
                foundInAll.prizeId.push(prize.id as string)

                // 同步更新传入的 person 对象，确保写入 DB 的是最新状态
                person.isWin = true
                person.prizeName = [...foundInAll.prizeName]
                person.prizeTime = [...foundInAll.prizeTime]
                person.prizeId = [...foundInAll.prizeId]
            }

            personConfig.value.alreadyPersonList.push(toRaw(person))
            // 同步写入 IndexDB
            personDb.updateData('allPersonList', toRaw(foundInAll || person))
            personDb.setData('alreadyPersonList', toRaw(person))
        })
    }
    // 从已中奖移动到未中奖
    function moveAlreadyToNot(person: IPersonConfig) {
        if (person.id === undefined || person.id == null) {
            return
        }
        const alreadyPersonListLength = personConfig.value.alreadyPersonList.length
        for (let i = 0; i < personConfig.value.allPersonList.length; i++) {
            if (person.id === personConfig.value.allPersonList[i].id) {
                personConfig.value.allPersonList[i].isWin = false
                personConfig.value.allPersonList[i].prizeName = []
                personConfig.value.allPersonList[i].prizeTime = []
                personConfig.value.allPersonList[i].prizeId = []
                personDb.updateData('allPersonList', toRaw(personConfig.value.allPersonList[i]))
                break
            }
        }
        const alreadyPersonListRaw = toRaw(personConfig.value.alreadyPersonList)
        for (let i = 0; i < alreadyPersonListLength; i++) {
            personConfig.value.alreadyPersonList = alreadyPersonListRaw.filter((item: IPersonConfig) =>
                item.id !== person.id,
            )
        }
        personDb.deleteData('alreadyPersonList', person)
    }
    // 删除指定人员
    function deletePerson(person: IPersonConfig) {
        if (person.id !== undefined || person.id != null) {
            const allPersonListRaw = toRaw(personConfig.value.allPersonList)
            const alreadyPersonListRaw = toRaw(personConfig.value.alreadyPersonList)
            personConfig.value.allPersonList = allPersonListRaw.filter((item: IPersonConfig) => item.id !== person.id)
            personConfig.value.alreadyPersonList = alreadyPersonListRaw.filter((item: IPersonConfig) => item.id !== person.id)
            personDb.deleteData('allPersonList', person)
            personDb.deleteData('alreadyPersonList', person)
        }
    }
    // 删除所有人员
    function deleteAllPerson() {
        personConfig.value.allPersonList = []
        personConfig.value.alreadyPersonList = []
        personDb.deleteAll('allPersonList')
        personDb.deleteAll('alreadyPersonList')
    }

    // 删除所有人员
    function resetPerson() {
        personConfig.value.allPersonList = []
        personConfig.value.alreadyPersonList = []
        personDb.deleteAll('allPersonList')
        personDb.deleteAll('alreadyPersonList')
    }
    // 重置已中奖人员
    function resetAlreadyPerson() {
        // 把已中奖人员合并到未中奖人员，要验证是否已存在
        personConfig.value.allPersonList.forEach((item: IPersonConfig) => {
            item.isWin = false
            item.prizeName = []
            item.prizeTime = []
            item.prizeId = []
        })
        personConfig.value.alreadyPersonList = []
        const allPersonListRaw = toRaw(personConfig.value.allPersonList)
        personDb.deleteAll('allPersonList')
        personDb.setAllData('allPersonList', allPersonListRaw)
        personDb.deleteAll('alreadyPersonList')
    }
    function setDefaultPersonList() {
        personConfig.value.allPersonList = defaultPersonList.map((item: any) => {
            item.uuid = uuidv4()
            item.firstRoundPriority = false
            item.isStar = false
            return item
        })
        personConfig.value.alreadyPersonList = []
        personDb.setAllData('allPersonList', personConfig.value.allPersonList)
        personDb.deleteAll('alreadyPersonList')
    }
    // 重置所有配置
    function reset() {
        personConfig.value = {
            allPersonList: [] as IPersonConfig[],
            alreadyPersonList: [] as IPersonConfig[],
        }
        personDb.deleteAll('allPersonList')
        personDb.deleteAll('alreadyPersonList')
    }
    return {
        personConfig,
        getPersonConfig,
        getAllPersonList,
        getNotThisPrizePersonList,
        getAlreadyPersonList,
        getAlreadyPersonDetail,
        getNotPersonList,
        getFirstRoundPoolCount,
        getFirstRoundPoolTotalCount,
        toggleFirstRoundPriority,
        addNotPersonList,
        saveToDb,
        addOnePerson,
        addAlreadyPersonList,
        moveAlreadyToNot,
        deletePerson,
        deleteAllPerson,
        resetPerson,
        resetAlreadyPerson,
        setDefaultPersonList,
        reset,
        toggleIsStar,
    }
})
