import Table from '../../components/table/Table'
import { App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import {
  ACTION_TYPE,
  SEARCH_TYPE,
  CUSTOMER_TYPE,
  ACCOUNT_TYPE,
  BASE_STATUS,
  BASE_YES_NO,
  HTTP_STATUS
} from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import StatusTag from '../../components/tags/StatusTag'
import CheckTag from '../../components/tags/CheckTag'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import collaboratorService, { COLLABORATOR_API } from '../../services/collaboratorService'
import { formatNumber, parseFilter, downloadMedia, formatDate } from '../../utils'
import { ROUTE_PATH } from '../../routes/routePath'
import { COLLABORATOR_LEVEL_API } from '../../services/collaboratorLevelService'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import DeauthenticateModal from '../../components/modals/DeauthenticateModal'
const CollaboratorAdminManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [openDeauthenticate, setOpenDeauthenticate] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const { t } = useTranslation()
  const { state, dispatch } = useContextGlobal()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('collaborator:management.title')
  }, [t])

  const { data: dataTable, isFetching } = useQuery({
    queryKey: ['collaborators', dataFilter],
    queryFn: () => collaboratorService.getCollaborators(dataFilter)
  })

  const currentPeriod = useMemo(() => {
    const d = dayjs()
    const quarter = Math.ceil((d.month() + 1) / 3)
    return `${d.year()}-Q${quarter}`
  }, [])

  const onView = useCallback(
    (_, record) => {
      if (record?.id) {
        navigate(ROUTE_PATH.COLLABORATOR_VIEW.replace(':id', record.id))
      }
    },
    [navigate]
  )

  const onEdit = useCallback(
    (_, record) => {
      if (record?.id) {
        navigate(ROUTE_PATH.COLLABORATOR_EDIT.replace(':id', record.id))
      }
    },
    [navigate]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${COLLABORATOR_API.EXPORT}?${parseFilter(dataFilter || {})}`,
      t('collaborator:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      }
    )
  }, [dataFilter, t, dispatch])

  const onDeauthenticate = useCallback((_, record) => {
    setSelectedRecord(record)
    setOpenDeauthenticate(true)
  }, [])

  const deauthenticateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return await collaboratorService.deauthenticateCollaborator(id, data)
    },
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaborators'] })
        notificationApi.success({ description: t('collaborator:messages.deauthenticateSuccess') })
        setOpenDeauthenticate(false)
        setSelectedRecord(null)
      } else {
        notificationApi.error({
          description: t('collaborator:messages.deauthenticateError')
        })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const handleDeauthenticateConfirm = useCallback(
    data => {
      if (selectedRecord?.id) {
        deauthenticateMutation.mutate({ id: selectedRecord.id, data })
      }
    },
    [selectedRecord, deauthenticateMutation]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:table.action'),
        key: 'action',
        align: 'center',
        render: (_, record) => {
          return (
            <Space>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onView(ACTION_TYPE.VIEW, record)}
                title={t('common:action.view')}
              />
              <ButtonActionTable
                icon={<Icon name="Edit" />}
                onClick={() => onEdit(ACTION_TYPE.UPDATE, record)}
                title={t('common:action.edit')}
                permissionKey={PERMISSION_KEY.COLLABORATOR.UPDATE}
              />
              {record.status === 1 && (
                <ButtonActionTable
                  icon={<Icon name="X" />}
                  onClick={() => onDeauthenticate(ACTION_TYPE.DELETE, record)}
                  title={t('collaborator:action.deauthenticate')}
                  permissionKey={PERMISSION_KEY.COLLABORATOR.DEAUTHENTICATE}
                  color="danger"
                  danger
                />
              )}
            </Space>
          )
        }
      },
      {
        title: t('collaborator:table.userId'),
        dataIndex: 'userId',
        render: (_, record) => <Link to={ROUTE_PATH.USER_VIEW.replace(':id', record.userId)}>{record.userId}</Link>
      },
      {
        title: t('collaborator:table.username'),
        dataIndex: 'username'
      },
      {
        title: t('collaborator:table.name'),
        dataIndex: 'fullName'
      },
      {
        title: t('collaborator:table.customerType'),
        dataIndex: 'customerType',
        render: (_, record) => (record.customerType ? t(`common:customerType.${record.customerType}`) : '')
      },
      {
        title: t('collaborator:table.accountType'),
        dataIndex: 'accountType',
        render: (_, record) => t(`common:accountType.${record.accountType}`)
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => <StatusTag status={record.status} />
      },
      {
        title: t('collaborator:table.isElectronicContract'),
        dataIndex: 'isElectronicContract',
        align: 'center',
        render: (_, record) => <CheckTag value={record.isElectronicContract} />
      },
      {
        title: t('collaborator:table.level'),
        dataIndex: 'collaboratorLevelName'
      },
      {
        title: t('collaborator:table.percentKpiAchieved'),
        dataIndex: 'percentKpiAchieved',
        width: 140,
        render: (_, record) => {
          const value = record.percentKpiAchieved != null ? `${formatNumber(record.percentKpiAchieved)}%` : ''
          if (!value || !record.userId) return value
          return (
            <Link
              to={ROUTE_PATH.COLLABORATOR_KPI_HISTORY_MANAGEMENT}
              state={{ dataFilter: { collaboratorId: record.id, period: currentPeriod } }}
            >
              {value}
            </Link>
          )
        }
      },
      {
        title: t('collaborator:table.totalCommissionAmount'),
        dataIndex: 'totalCommissionAmount',
        width: 140,
        render: (_, record) =>
          record.totalCommissionAmount != null ? formatNumber(Math.floor(Number(record.totalCommissionAmount))) : ''
      },
      {
        title: t('collaborator:table.totalCommissionPaid'),
        dataIndex: 'totalCommissionPaid',
        width: 140,
        render: (_, record) =>
          record.totalCommissionPaid != null ? formatNumber(Math.floor(Number(record.totalCommissionPaid))) : ''
      },
      {
        title: t('collaborator:table.numberOfViolations'),
        dataIndex: 'numberOfViolations',
        width: 100
      },
      {
        title: t('collaborator:table.numberOfCandidates'),
        dataIndex: 'numberOfCandidates',
        width: 120
      },
      {
        title: t('collaborator:table.approvedBy'),
        dataIndex: 'approvedBy',
        width: 120
      },
      {
        title: t('collaborator:table.approvedDate'),
        dataIndex: 'approvedDate',
        width: 120,
        render: (_, record) => formatDate(record.approvedDate) ?? ''
      }
    ],
    [t, onView, onEdit, onDeauthenticate]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'username',
        label: t('collaborator:search.username')
      },
      {
        name: 'type',
        label: t('collaborator:search.customerType'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(CUSTOMER_TYPE)
          .filter(key => key !== ACCOUNT_TYPE.INTERNAL)
          .map(key => ({
            label: t(`common:customerType.${key.toUpperCase()}`),
            value: CUSTOMER_TYPE[key]
          }))
      },
      {
        name: 'fullName',
        label: t('collaborator:search.name')
      },
      {
        name: 'phoneNumber',
        label: t('collaborator:search.phoneNumber')
      },
      {
        name: 'status',
        label: t('collaborator:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_STATUS.map((ele, index) => ({ label: t(ele), value: index }))
      },
      {
        name: 'collaboratorLevelId',
        label: t('collaborator:search.level'),
        type: SEARCH_TYPE.SELECT,
        url: COLLABORATOR_LEVEL_API.LIST,
        mapFunction: level => ({
          label: level.name,
          value: level.id
        })
      },
      {
        name: 'isElectronicContract',
        label: t('collaborator:search.isElectronicContract'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({ label: t(ele), value: index }))
      }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.COLLABORATOR.EXPORT}
        />
      </>
    ),
    [t, onExport, state.isLoadingButton]
  )

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        isAuditTrail
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        extra={renderExtra}
      />
      <DeauthenticateModal
        open={openDeauthenticate}
        onCancel={() => {
          setOpenDeauthenticate(false)
          setSelectedRecord(null)
        }}
        onConfirm={handleDeauthenticateConfirm}
        record={selectedRecord}
      />
    </>
  )
}

export default CollaboratorAdminManagement
