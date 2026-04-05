import Table from '../../components/table/Table'
import { Form, App } from 'antd'
import React, { useEffect, useMemo, useState } from 'react'
import { SEARCH_TYPE } from '../../utils/constants'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import collaboratorKpiHistoryService from '../../services/collaboratorKpiHistoryService'
import { formatDateTime } from '../../utils/timezone'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { COLLABORATOR_API } from '../../services/collaboratorService'
const CollaboratorKpiHistoryAdminManagement = () => {
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formFilter] = Form.useForm()
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('collaboratorKpiHistory:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['collaboratorKpiHistories', dataFilter],
    queryFn: async () => {
      return await collaboratorKpiHistoryService.getCollaboratorKpiHistories(dataFilter)
    }
  })

  const columns = useMemo(
    () => [
      {
        title: t('collaboratorKpiHistory:table.collaborator'),
        dataIndex: 'collaborator',
        width: 200,
        render: (_, record) => {
          if (!record.collaborator) return '-'
          return (
            <Link
              to={ROUTE_PATH.COLLABORATOR_MANAGEMENT}
              state={{
                dataFilter: {
                  fullName: record.collaborator.fullName
                }
              }}
            >
              {`${record.collaborator.fullName}`}
            </Link>
          )
        }
      },
      {
        title: t('collaboratorKpiHistory:table.period'),
        dataIndex: 'period',
        width: 160,
        render: (_, record) => record.kpiTarget?.period || '-'
      },
      {
        title: t('collaboratorKpiHistory:table.totalCandidatesImported'),
        dataIndex: 'totalCandidatesImported',
        width: 180
      },
      {
        title: t('collaboratorKpiHistory:table.totalCandidatesPassedRound1'),
        dataIndex: 'totalCandidatesPassedRound1',
        width: 200
      },
      {
        title: t('collaboratorKpiHistory:table.totalCandidatesPassedRound2'),
        dataIndex: 'totalCandidatesPassedRound2',
        width: 200
      },
      {
        title: t('collaboratorKpiHistory:table.totalCandidatesOnboarded'),
        dataIndex: 'totalCandidatesOnboarded',
        width: 200
      },
      {
        title: t('collaboratorKpiHistory:table.successRate'),
        dataIndex: 'successRate',
        width: 140,
        render: (_, record) => (record.successRate ? `${(record.successRate * 100).toFixed(2)}%` : '-')
      },
      {
        title: t('collaboratorKpiHistory:table.calculatedStartAt'),
        dataIndex: 'calculatedStartAt',
        width: 180,
        render: (_, record) => formatDateTime(record.calculatedStartAt)
      },
      {
        title: t('collaboratorKpiHistory:table.calculatedEndAt'),
        dataIndex: 'calculatedEndAt',
        width: 180,
        render: (_, record) => formatDateTime(record.calculatedEndAt)
      },
      {
        title: t('common:field.createdAt'),
        dataIndex: 'createdAt',
        width: 180,
        render: (_, record) => formatDateTime(record.createdAt)
      }
    ],
    [t]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'collaboratorId',
        label: t('collaboratorKpiHistory:search.collaborator'),
        type: SEARCH_TYPE.SELECT,
        url: COLLABORATOR_API.LIST,
        filterName: 'fullName',
        mapFunction: collaborator => ({
          label: `${collaborator.fullName}`,
          value: collaborator.id
        })
      },
      {
        name: 'period',
        label: t('collaboratorKpiHistory:search.period'),
        type: SEARCH_TYPE.INPUT
      }
    ],
    [t]
  )

  return (
    <Table
      dataTable={dataTable}
      columns={columns}
      loading={isFetching}
      dataFilter={dataFilter}
      setDataFilter={setDataFilter}
      searchHeaders={searchHeaders}
      formFilter={formFilter}
    />
  )
}

export default CollaboratorKpiHistoryAdminManagement
