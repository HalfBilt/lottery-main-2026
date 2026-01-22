import type { IPersonConfig } from '@/types/storeType'
import confetti from 'canvas-confetti'
import { Object3D, Vector3 } from 'three'
import { filterData } from '@/utils'
/**
 * @description 初始化表格数据
 * @param0 allPersonList 所有人的列表
 * @param1 rowCount 行数，默认是7行
 * @returns 表格数据
 */
export function initTableData({ allPersonList, rowCount }: { allPersonList: IPersonConfig[], rowCount: number }): IPersonConfig[] {
    let tableData: IPersonConfig[] = []
    if (allPersonList.length <= 0) {
        return []
    }
    const totalCount = rowCount * 7
    const allPersonLength = allPersonList.length
    // 如果总人数少于 rowCount * 7，则通过自我复制补全，确保球体/表格看起来饱满
    if (allPersonLength < totalCount) {
        const repeatCount = Math.ceil(totalCount / allPersonLength)
        tableData = Array.from({ length: repeatCount }, () => JSON.parse(JSON.stringify(allPersonList))).flat()
    }
    else {
        // 如果人数已经足够，则展示全部人员，不再截断为 49 个
        tableData = [...allPersonList]
    }
    // 处理坐标信息，传递全部数据
    tableData = filterData(tableData, rowCount)
    return tableData
}

/**
 * @description 横铺图形：处理数据，把每个卡片在界面的位置写入
 * @param0 tableData 表格数据
 * @param1 rowCount 每行有多少个元素
 * @param2 cardSize 卡片的大小
 * @returns  Object3D[]
 */
export function createTableVertices({ tableData, rowCount, cardSize, sceneTopOffset = 800 }: { tableData: IPersonConfig[], rowCount: number, cardSize: { width: number, height: number }, sceneTopOffset?: number }): Object3D[] {
    const tableLen = tableData.length
    const objects: Object3D[] = []
    for (let i = 0; i < tableLen; i++) {
        const object = new Object3D()

        object.position.x = tableData[i].x * (cardSize.width + 40) - rowCount * 90
        object.position.y = -tableData[i].y * (cardSize.height + 20) + sceneTopOffset
        object.position.z = 0
        objects.push(object)
        // targets.table.push(object)
    }
    return objects
}
/**
 * @description 创建球体
 * @param0 objectsLength 物体的个数
 * @returns Object3D[]
 */
export function createSphereVertices({ objectsLength, sceneTopOffset = 0 }: { objectsLength: number, sceneTopOffset?: number }): Object3D[] {
    let i = 0
    const resObjects: Object3D[] = []
    // const objLength = objects.value.length
    const vector = new Vector3()

    for (; i < objectsLength; ++i) {
        const phi = Math.acos(-1 + (2 * i) / objectsLength)
        const theta = Math.sqrt(objectsLength * Math.PI) * phi
        const object = new Object3D()

        object.position.x = 800 * Math.cos(theta) * Math.sin(phi)
        object.position.y = 800 * Math.sin(theta) * Math.sin(phi) + (sceneTopOffset - 800) // 动态偏移，减去800是因为sphere基准是0
        object.position.z = -800 * Math.cos(phi)

        // rotation object
        vector.copy(object.position).multiplyScalar(2)
        object.lookAt(vector)
        resObjects.push(object)
    }
    return resObjects
}

export function confettiFire() {
    const duration = 1.5 * 1000 // 缩短渲染时间从3秒到1.5秒
    const end = Date.now() + duration;
    (function frame() {
        // launch a few confetti from the left edge
        confetti({
            particleCount: 1, // 减少粒子数量从2到1
            angle: 60,
            spread: 55,
            origin: { x: 0 },
        })
        // and launch a few from the right edge
        confetti({
            particleCount: 1, // 减少粒子数量从2到1
            angle: 120,
            spread: 55,
            origin: { x: 1 },
        })

        // keep going until we are out of time
        if (Date.now() < end) {
            requestAnimationFrame(frame)
        }
    }())
    // 减少centerFire调用次数，只保留2次主要的烟花效果
    centerFire(0.3, {
        spread: 50,
        startVelocity: 45,
    })
    centerFire(0.2, {
        spread: 80,
        decay: 0.92,
        scalar: 1.0,
    })
}
function centerFire(particleRatio: number, opts: any) {
    const count = 100 // 减少基础粒子数量从200到100
    confetti({
        origin: { y: 0.7 },
        ...opts,
        particleCount: Math.floor(count * particleRatio),
    })
}
