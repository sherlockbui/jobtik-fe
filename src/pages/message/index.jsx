import Table from '../../components/table/Table'
import { App, Tag } from 'antd'
import React, { useEffect, useMemo, useState } from 'react'
import {
  SEARCH_TYPE,
  MESSAGE_TYPE,
  MESSAGE_TYPE_COLOR,
  MESSAGE_STATUS,
  MESSAGE_STATUS_COLOR,
  DATETIME_FORMATS
} from '../../utils/constants'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import messageService from '../../services/messageService'
import { useLocation } from 'react-router-dom'
import TruncatedTextWithTooltip from '../../components/TruncatedTextWithTooltip'
import { formatDate } from '../../utils'
const MessageAdminManagement = () => {
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('message:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['messages', dataFilter],
    queryFn: async () => {
      return await messageService.getMessages(dataFilter)
    }
  })

  const columns = useMemo(
    () => [
      {
        title: t('message:table.sender'),
        dataIndex: 'sender',
        width: 150
      },
      {
        title: t('message:table.receiver'),
        dataIndex: 'receiver',
        width: 150
      },
      {
        title: t('message:table.type'),
        dataIndex: 'type',
        width: 120,
        align: 'center',
        render: type => {
          if (!type) return '-'
          return <Tag color={MESSAGE_TYPE_COLOR[type] || 'default'}>{t(`message:type.${type}`)}</Tag>
        }
      },
      {
        title: t('message:table.title'),
        dataIndex: 'title',
        width: 200,
        render: text => <TruncatedTextWithTooltip text={text} maxLength={40} />
      },
      {
        title: t('message:table.brief'),
        dataIndex: 'brief',
        width: 200,
        render: text => <TruncatedTextWithTooltip text={text} maxLength={40} />
      },
      {
        title: t('message:table.content'),
        dataIndex: 'content',
        width: 250,
        render: text =>
          text ? (
            <TruncatedTextWithTooltip
              text={text}
              maxLength={50}
              placement="topLeft"
              renderTooltipContent={value => (
                <pre
                  style={{
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxWidth: '500px',
                    maxHeight: '400px',
                    overflow: 'auto'
                  }}
                >
                  {value}
                </pre>
              )}
            />
          ) : (
            '-'
          )
      },
      {
        title: t('message:table.status'),
        dataIndex: 'status',
        width: 120,
        align: 'center',
        render: status => {
          if (!status) return '-'
          return <Tag color={MESSAGE_STATUS_COLOR[status] || 'default'}>{t(`message:status.${status}`)}</Tag>
        }
      },
      {
        title: t('message:table.triedTime'),
        dataIndex: 'triedTime',
        width: 100,
        align: 'center'
      },
      {
        title: t('message:table.requestTime'),
        dataIndex: 'requestTime',
        width: 180,
        render: (_, record) => {
          return formatDate(record.requestTime, DATETIME_FORMATS.DATE_DMY_TIME)
        }
      },
      {
        title: t('message:table.responseMessage'),
        dataIndex: 'responseMessage',
        width: 200,
        render: text => <TruncatedTextWithTooltip text={text} maxLength={40} />
      },
      {
        title: t('message:table.createdBy'),
        dataIndex: 'createdBy',
        width: 150
      },
      {
        title: t('common:field.createdAt'),
        dataIndex: 'createdAt',
        width: 180,
        render: (_, record) => {
          return formatDate(record.createdAt, DATETIME_FORMATS.DATE_DMY_TIME)
        }
      }
    ],
    [t]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'type',
        label: t('message:search.type'),
        type: SEARCH_TYPE.SELECT,
        options: Object.values(MESSAGE_TYPE).map(value => ({
          label: t(`message:type.${value}`),
          value
        }))
      },
      {
        name: 'status',
        label: t('message:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: Object.values(MESSAGE_STATUS).map(value => ({
          label: t(`message:status.${value}`),
          value
        }))
      },
      {
        name: 'createdFromAt',
        label: t('message:search.createdFromAt'),
        type: SEARCH_TYPE.DATE
      },
      {
        name: 'createdToAt',
        label: t('message:search.createdToAt'),
        type: SEARCH_TYPE.DATE
      }
    ],
    [t]
  )

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
      />
    </>
  )
}

export default MessageAdminManagement
