import Table from '../../components/table/Table'
import { App } from 'antd'
import React, { useEffect, useMemo, useState } from 'react'
import { SEARCH_TYPE, APPLICATION_LOG_STATUS, APPLICATION_LOG_STATUS_TAG_COLOR } from '../../utils/constants'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import applicationLogService from '../../services/applicationLogService'
import { formatDateTime } from '../../utils/timezone'
import { jsonInlineStyle, jsonTooltipStyle } from '../../styles/jsonPreStyle'
import StatusTag from '../../components/tags/StatusTag'
import { useLocation } from 'react-router-dom'
import TruncatedTextWithTooltip from '../../components/TruncatedTextWithTooltip'
const ApplicationLogAdminManagement = () => {
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('applicationLog:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['applicationLogs', dataFilter],
    queryFn: async () => {
      return (await applicationLogService.getApplicationLogs(dataFilter)) || []
    }
  })

  const columns = useMemo(
    () => [
      {
        title: t('applicationLog:table.applicationName'),
        dataIndex: 'applicationName',
        width: 200,
        render: text => <TruncatedTextWithTooltip text={text} maxLength={30} />
      },
      {
        title: t('applicationLog:table.action'),
        dataIndex: 'action',
        width: 150,
        render: text => <TruncatedTextWithTooltip text={text} maxLength={30} />
      },
      {
        title: t('applicationLog:table.ip'),
        dataIndex: 'ip',
        width: 150
      },
      {
        title: t('applicationLog:table.status'),
        dataIndex: 'status',
        width: 120,
        align: 'center',
        render: status => {
          if (status === undefined || status === null) return '-'
          const statusOptions = Object.keys(APPLICATION_LOG_STATUS).reduce((acc, key) => {
            const value = APPLICATION_LOG_STATUS[key]
            acc[value] = {
              color: APPLICATION_LOG_STATUS_TAG_COLOR[value],
              label: t(`applicationLog:status.${key.toLowerCase()}`)
            }
            return acc
          }, {})
          return <StatusTag status={status} statusOptions={statusOptions} />
        }
      },
      {
        title: t('applicationLog:table.requestData'),
        dataIndex: 'requestData',
        width: 300,
        render: data =>
          data ? (
            <TruncatedTextWithTooltip
              text={data}
              maxLength={80}
              placement="topLeft"
              textStyle={jsonInlineStyle}
              isJson
              renderTooltipContent={content => <pre style={jsonTooltipStyle}>{content}</pre>}
              tooltipProps={{ overlayStyle: { maxWidth: '600px' } }}
            />
          ) : (
            '-'
          )
      },
      {
        title: t('applicationLog:table.responseData'),
        dataIndex: 'responseData',
        width: 300,
        render: data =>
          data ? (
            <TruncatedTextWithTooltip
              text={data}
              maxLength={80}
              placement="topLeft"
              textStyle={jsonInlineStyle}
              isJson
              renderTooltipContent={content => <pre style={jsonTooltipStyle}>{content}</pre>}
              tooltipProps={{ overlayStyle: { maxWidth: '600px' } }}
            />
          ) : (
            '-'
          )
      },
      {
        title: t('applicationLog:table.responseMessage'),
        dataIndex: 'responseMessage',
        width: 250,
        render: text => <TruncatedTextWithTooltip text={text} maxLength={40} />
      },
      {
        title: t('applicationLog:table.durationMs'),
        dataIndex: 'durationMs',
        width: 150,
        align: 'right',
        render: time => {
          if (!time && time !== 0) return '-'
          return `${time}ms`
        }
      },
      {
        title: t('common:field.createdAt'),
        dataIndex: 'createdAt',
        width: 180,
        render: (_, record) => {
          return formatDateTime(record.createdAt)
        }
      }
    ],
    [t]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'keyword',
        label: t('applicationLog:search.keyword')
      },
      {
        name: 'status',
        label: t('applicationLog:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(APPLICATION_LOG_STATUS).map(key => ({
          label: t(`applicationLog:status.${key.toLowerCase()}`),
          value: APPLICATION_LOG_STATUS[key]
        }))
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

export default ApplicationLogAdminManagement
