import * as XLSX from 'xlsx'
import { addOtherInfo } from '@/utils'
// 定义消息类型
interface WorkerMessage {
    type: 'start' | 'stop' | 'reset'
    data: any
    templateData: any
}

let allData: any[] = []

const HEADER_MAP: Record<string, string> = {
    // 中文映射
    '编号': 'uid',
    '姓名': 'name',
    '部门': 'department',
    '身份': 'identity',
    // 英文映射
    'Number': 'uid',
    'Name': 'name',
    'Department': 'department',
    'Identity': 'identity',
}

function headersEqual(template: string[], actual: string[]): boolean {
    // 只要实际表头中包含核心字段即可，不再强制要求长度一致
    const coreHeaders = ['uid', 'name', 'department', 'identity']
    const actualMapped = actual.map(h => HEADER_MAP[h.trim()] || h.trim())
    return coreHeaders.every(core => actualMapped.includes(core))
}

function mapKeys(data: any[]): any[] {
    return data.map((item) => {
        const newItem: any = {}
        Object.keys(item).forEach((key) => {
            const mappedKey = HEADER_MAP[key.trim()] || key.trim()
            newItem[mappedKey] = item[key]
        })
        return newItem
    })
}

// 接收主线程消息
globalThis.onmessage = async (e: MessageEvent<WorkerMessage>) => {
    switch (e.data.type) {
        case 'start':
            {
                const fileData = e.data.data
                const templateData = e.data.templateData

                const workBook = XLSX.read(fileData, { type: 'binary', cellDates: true })
                const workSheet = workBook.Sheets[workBook.SheetNames[0]]
                const rawExcelData: any[] = XLSX.utils.sheet_to_json(workSheet)

                if (rawExcelData.length === 0) {
                    globalThis.postMessage({
                        type: 'error',
                        data: null,
                        message: 'empty data',
                    })
                    return
                }

                const templateWorkBook = XLSX.read(templateData, { type: 'array', cellDates: true })
                const templateWorkSheet = templateWorkBook.Sheets[templateWorkBook.SheetNames[0]]
                const templateExcelData: any[] = XLSX.utils.sheet_to_json(templateWorkSheet)

                const templateHeader = Object.keys(templateExcelData[0] || {})
                const header = Object.keys(rawExcelData[0] || {})

                if (!headersEqual(templateHeader, header)) {
                    globalThis.postMessage({
                        type: 'error',
                        data: null,
                        message: 'not right template',
                    })
                    return
                }

                // 映射键名并添加额外信息
                const mappedData = mapKeys(rawExcelData)
                allData = addOtherInfo(mappedData)

                globalThis.postMessage({
                    type: 'done',
                    data: allData,
                    message: '读取完成',
                })
                break
            }
        default:
            globalThis.postMessage({
                type: 'fail',
                data: null,
                message: '读取失败',
            })
            break
    }
}
