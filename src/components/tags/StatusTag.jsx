import { Tag } from 'antd'
import { BASE_STATUS } from '../../utils/constants'
import { useTranslation } from 'react-i18next'

const COLOR = { 1: 'processing', 0: 'default' }

const StatusTag = ({ status, statusOptions, value, label = BASE_STATUS }) => {
  const { t } = useTranslation()
  if (statusOptions) {
    const option = statusOptions[status]
    if (!option) return null
    return <Tag color={option.color}>{option.label}</Tag>
  }
  if (typeof status === 'boolean') {
    const color = status ? 'green' : 'red'
    const text = status ? t(BASE_STATUS[1]) : t(BASE_STATUS[0])
    return <Tag color={color}>{text}</Tag>
  }
  const finalValue = value ?? status
  return <Tag color={COLOR[finalValue]}>{t(label[finalValue]) ?? t(label[0])}</Tag>
}

export default StatusTag
