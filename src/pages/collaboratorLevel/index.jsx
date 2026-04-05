import Table from '../../components/table/Table'
import { App, Space, Tooltip } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE, BASE_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import StatusTag from '../../components/tags/StatusTag'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import collaboratorLevelService from '../../services/collaboratorLevelService'
import { formatNumber, formatDate, truncateText, shouldTruncate } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
const CollaboratorLevelAdminManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('collaboratorLevel:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['collaboratorLevels', dataFilter],
    queryFn: () => collaboratorLevelService.getCollaboratorLevels(dataFilter)
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return collaboratorLevelService.deleteCollaboratorLevel(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorLevels'] })
        notificationApi.success({ description: t('collaboratorLevel:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onAction = useCallback(
    (action, record) => {
      if (action === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.COLLABORATOR_LEVEL_VIEW.replace(':id', record.id))
      } else if (action === ACTION_TYPE.CREATE) {
        navigate(ROUTE_PATH.COLLABORATOR_LEVEL_CREATE)
      } else if (action === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.COLLABORATOR_LEVEL_EDIT.replace(':id', record.id))
      }
    },
    [navigate]
  )

  const onDelete = useCallback(
    record => {
      deleteMutation.mutate(record.id)
    },
    [deleteMutation]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:table.action'),
        key: 'action',
        align: 'center',
        fixed: 'right',
        render: (_, record) => (
          <Space>
            <ButtonActionTable
              icon={<Icon name="Eye" />}
              onClick={() => onAction(ACTION_TYPE.VIEW, record)}
              title={t('common:action.view')}
            />
            <ButtonActionTable
              icon={<Icon name="Edit" />}
              onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
              title={t('common:action.edit')}
              permissionKey={PERMISSION_KEY.COLLABORATOR_LEVEL.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('collaboratorLevel:confirm.delete.title')}
              description={t('collaboratorLevel:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.COLLABORATOR_LEVEL.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('collaboratorLevel:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('collaboratorLevel:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('collaboratorLevel:table.sortOrder'),
        dataIndex: 'sortOrder',
        width: 100
      },
      {
        title: t('collaboratorLevel:table.minOnboardCount'),
        dataIndex: 'minOnboardCount',
        width: 150,
        render: (_, record) => formatNumber(record.minOnboardCount)
      },
      {
        title: t('collaboratorLevel:table.accumulationCycleMonths'),
        dataIndex: 'accumulationCycleMonths',
        width: 150,
        render: (_, record) => formatNumber(record.accumulationCycleMonths)
      },
      {
        title: t('collaboratorLevel:table.upgradeReward'),
        dataIndex: 'upgradeReward',
        width: 150,
        render: (_, record) => formatNumber(record.upgradeReward)
      },
      {
        title: t('collaboratorLevel:table.effectiveFrom'),
        dataIndex: 'effectiveFrom',
        width: 160,
        render: (_, record) => formatDate(record.effectiveFrom)
      },
      {
        title: t('collaboratorLevel:table.effectiveTo'),
        dataIndex: 'effectiveTo',
        width: 160,
        render: (_, record) => formatDate(record.effectiveTo)
      },
      {
        title: t('collaboratorLevel:table.numberOfBenefits'),
        dataIndex: 'numberOfBenefits',
        width: 120,
        render: (_, record) => formatNumber(record.numberOfBenefits || 0)
      },
      {
        title: t('common:table.note'),
        dataIndex: 'note',
        width: 250,
        render: text => {
          const maxLength = 50
          const truncated = truncateText(text, maxLength)
          const needsTooltip = shouldTruncate(text, maxLength)

          if (needsTooltip) {
            return (
              <Tooltip title={text} placement="topLeft">
                <span style={{ cursor: 'help' }}>{truncated}</span>
              </Tooltip>
            )
          }

          return <span>{text}</span>
        }
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => <StatusTag status={record.status} />
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'code',
        label: t('collaboratorLevel:search.code')
      },
      {
        name: 'name',
        label: t('collaboratorLevel:search.name')
      },
      {
        name: 'sort',
        label: t('collaboratorLevel:search.sortOrder'),
        type: SEARCH_TYPE.INPUT_NUMBER
      },
      {
        name: 'status',
        label: t('common:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_STATUS.map((ele, index) => ({ label: t(ele), value: index }))
      }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <ButtonActionTable
        title={t('common:action.create')}
        text={t('common:action.create')}
        icon={<Icon name="Plus" />}
        onClick={() => onAction(ACTION_TYPE.CREATE, null)}
        variant="solid"
        permissionKey={PERMISSION_KEY.COLLABORATOR_LEVEL.CREATE}
      />
    ),
    [t, onAction]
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
        extra={renderExtra}
        isAuditTrail
      />
    </>
  )
}

export default CollaboratorLevelAdminManagement
