import type { IPersonConfig } from '@/types/storeType'
import i18n from '@/locales/i18n'

interface IColumnsProps {
    handleDeletePerson: (row: IPersonConfig) => void
    handleToggleFirstRoundPriority: (row: IPersonConfig) => void
    handleToggleIsStar: (row: IPersonConfig) => void
}
export function tableColumns(props: IColumnsProps) {
    return [
        {
            label: '',
            props: 'firstRoundPriority',
            formatValue(row: IPersonConfig) {
                return `<span class="cursor-pointer select-none transition-all duration-300 ${row.firstRoundPriority ? 'text-yellow-500 scale-125' : 'text-gray-300 opacity-20 hover:opacity-100'}" title="首轮优先">${row.firstRoundPriority ? '★' : '☆'}</span>`
            },
            onClick: (row: IPersonConfig) => {
                props.handleToggleFirstRoundPriority(row)
            },
        },
        {
            label: '',
            props: 'isStar',
            formatValue(row: IPersonConfig) {
                // 使用紫色星标区分阳光普照资格，低调处理
                return `<span class="cursor-pointer select-none transition-all duration-300 ${row.isStar ? 'text-purple-400 scale-110' : 'text-gray-300 opacity-20 hover:opacity-100'}" title="特殊标记">${row.isStar ? '★' : '☆'}</span>`
            },
            onClick: (row: IPersonConfig) => {
                props.handleToggleIsStar && props.handleToggleIsStar(row)
            },
        },
        {
            label: i18n.global.t('data.number'),
            props: 'uid',
        },
        {
            label: i18n.global.t('data.name'),
            props: 'name',
        },
        {
            label: i18n.global.t('data.department'),
            props: 'department',
        },
        {
            label: i18n.global.t('data.identity'),
            props: 'identity',
        },
        {
            label: i18n.global.t('data.isWin'),
            props: 'isWin',
            formatValue(row: IPersonConfig) {
                return row.isWin ? i18n.global.t('data.yes') : i18n.global.t('data.no')
            },
        },
        {
            label: i18n.global.t('data.operation'),
            actions: [
                {
                    label: i18n.global.t('data.delete'),
                    type: 'btn-error',
                    onClick: (row: IPersonConfig) => {
                        props.handleDeletePerson(row)
                    },
                },

            ],
        },
    ]
}
