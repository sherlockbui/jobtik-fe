import React, { useMemo } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { formatDate } from '../../utils'
import Table from '../table/Table'

const UpdateHistoryList = ({ title, dataTable = [] }) => {
  const { t } = useTranslation()
  const columns = useMemo(
    () => [
      {
        title: t('common:table.action'),
        dataIndex: 'actionName',
        key: 'actionName',
        width: 140,
        ellipsis: true,
        render: (_, record) => {
          const key = record.actionName
          const translated = key ? t(`actionHistory:action.${key}`) : '-'
          return translated !== `actionHistory:action.${key}` ? translated : key || '-'
        }
      },
      {
        title: t('common:table.content'),
        dataIndex: 'descrition',
        key: 'description',
        ellipsis: false,
        render: (_, record) => {
          const text = record.description || '-'
          const parts = text.split(/<br\s*\/?>/gi)
          if (parts.length <= 1) {
            return <span style={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{text}</span>
          }
          return (
            <span style={{ wordBreak: 'break-word' }}>
              {parts.map((part, index) => (
                <React.Fragment key={index}>
                  {part}
                  {index < parts.length - 1 && <br />}
                </React.Fragment>
              ))}
            </span>
          )
        }
      },
      { title: t('common:table.createdBy'), dataIndex: 'createdBy', key: 'createdBy' },
      {
        title: t('common:table.createdAt'),
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (_, record) => formatDate(record.createdAt)
      }
    ],
    [t]
  )

  return (
    <Card title={title}>
      <Table noCard noIndex noPage columns={columns} dataTable={dataTable} />
    </Card>
  )
}

export default UpdateHistoryList
