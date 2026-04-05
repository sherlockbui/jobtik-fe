import Table from '../../components/table/Table'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE, POLICY_TYPE, BASE_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import StatusTag from '../../components/tags/StatusTag'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import policyService, { POLICY_API } from '../../services/policyService'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { downloadMedia, parseFilter } from '../../utils'
import { useContextGlobal } from '../../hooks/useContext'
const PolicyAdminManagement = () => {
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const navigate = useNavigate()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { state, dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('policy:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['policies', dataFilter],
    queryFn: () => policyService.getPolicies(dataFilter),
    staleTime: 0
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return policyService.deletePolicy(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['policies'] })
        notificationApi.success({ description: t('policy:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const onAction = useCallback(
    (action, record) => {
      if (action === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.POLICY_VIEW.replace(':id', record.id))
      } else if (action === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.POLICY_EDIT.replace(':id', record.id))
      } else if (action === ACTION_TYPE.CREATE) {
        navigate(ROUTE_PATH.POLICY_CREATE)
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
              permissionKey={PERMISSION_KEY.POLICY.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('policy:confirm.delete.title')}
              description={t('policy:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.POLICY.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('policy:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('policy:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('policy:table.type'),
        dataIndex: 'type',
        width: 200,
        render: (_, record) => {
          return t(`policy:type.${POLICY_TYPE[record.type]}`)
        }
      },
      {
        title: t('common:table.note'),
        dataIndex: 'description',
        width: 250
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
        name: 'name',
        label: t('policy:search.name')
      },
      {
        name: 'type',
        label: t('policy:search.type'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(POLICY_TYPE).map(key => {
          return {
            label: t(`policy:type.${POLICY_TYPE[key]}`),
            value: POLICY_TYPE[key]
          }
        })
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
  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${POLICY_API.EXPORT}?${parseFilter(dataFilter)}`,
      t('policy:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notificationApi.error({ description: t(err) })
      }
    )
  }, [dataFilter, t, dispatch, notificationApi])

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          title={t('common:action.create')}
          text={t('common:action.create')}
          icon={<Icon name="Plus" />}
          onClick={() => onAction(ACTION_TYPE.CREATE, null)}
          variant="solid"
          permissionKey={PERMISSION_KEY.POLICY.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.POLICY.EXPORT}
        />
      </>
    ),
    [t, onAction, onExport, state.isLoadingButton]
  )

  return (
    <Table
      dataTable={dataTable}
      columns={columns}
      loading={isFetching}
      dataFilter={dataFilter}
      isAuditTrail
      setDataFilter={setDataFilter}
      searchHeaders={searchHeaders}
      extra={renderExtra}
    />
  )
}

export default PolicyAdminManagement
