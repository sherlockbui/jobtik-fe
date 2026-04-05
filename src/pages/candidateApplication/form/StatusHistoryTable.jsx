import React, { useMemo } from 'react'
import { Card } from 'antd'
import { formatDate } from '../../../utils'
import Table from '../../../components/table/Table'

const StatusHistoryTable = ({ title, dataTable = [], t }) => {
  const columns = useMemo(
    () => [
      {
        title: t('candidateApplication:form.statusHistoryTable.process'),
        dataIndex: 'recruitmentProcessName',
        key: 'recruitmentProcessName',
        width: 160,
        ellipsis: true,
        render: val => val ?? '-'
      },
      {
        title: t('candidateApplication:form.statusHistoryTable.status'),
        dataIndex: 'recruitmentProcessStatusName',
        key: 'recruitmentProcessStatusName',
        width: 120
      },
      {
        title: t('candidateApplication:form.statusHistoryTable.content'),
        dataIndex: 'content',
        ellipsis: false,
        key: 'content',
        render: (val, record) => {
          const text = val ?? record.description ?? record.note ?? '-'
          const parts = typeof text === 'string' ? text.split(/<br\s*\/?>/gi) : [text]
          if (parts.length <= 1) {
            return <span style={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>{String(text)}</span>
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
      {
        title: t('candidateApplication:form.statusHistoryTable.updatedBy'),
        dataIndex: 'createdBy',
        key: 'createdBy',
        width: 140,
        render: val => val ?? '-'
      },
      {
        title: t('candidateApplication:form.statusHistoryTable.updatedAt'),
        dataIndex: 'createdAt',
        key: 'createdAt',
        width: 140,
        render: val => (val ? formatDate(val) : '-')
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

export default StatusHistoryTable
