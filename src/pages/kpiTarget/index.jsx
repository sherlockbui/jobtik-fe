import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, SEARCH_TYPE, HTTP_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import kpiTargetService from '../../services/kpiTargetService'
import { formatDateTime } from '../../utils/timezone'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { COLLABORATOR_LEVEL_API } from '../../services/collaboratorLevelService'
const KpiTargetAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const [editingObject, setEditingObject] = useState(null)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('kpiTarget:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['kpiTargets', dataFilter],
    queryFn: () => kpiTargetService.getKpiTargets(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return kpiTargetService.createKpiTarget(form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['kpiTargets'] })
        notificationApi.success({ description: t('kpiTarget:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    },
    onSettled: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => {
      return kpiTargetService.updateKpiTarget(id, form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['kpiTargets'] })
        notificationApi.success({ description: t('kpiTarget:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    },
    onSettled: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return kpiTargetService.deleteKpiTarget(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['kpiTargets'] })
        notificationApi.success({ description: t('kpiTarget:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const onFinishEdit = useCallback(
    form => {
      if (form.id) {
        updateMutation.mutate({ id: form.id, form })
      } else {
        createMutation.mutate(form)
      }
    },
    [updateMutation, createMutation]
  )

  const onAction = useCallback(
    (action, record) => {
      setEditingObject(record)
      formEdit.setFieldsValue({
        actionType: action,
        ...(record || {})
      })
      setOpenEdit(true)
    },
    [formEdit]
  )

  const onCancelModal = useCallback(() => {
    setOpenEdit(false)
    setEditingObject(null)
    formEdit.resetFields()
  }, [formEdit])

  const onDelete = useCallback(
    record => {
      deleteMutation.mutate(record.id)
    },
    [deleteMutation]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:action.label'),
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
              permissionKey={PERMISSION_KEY.KPI_TARGET.UPDATE}
            />
            <ButtonConfirmDelete
              onConfirm={() => onDelete(record)}
              loading={deleteMutation.isPending}
              title={t('kpiTarget:confirm.delete.title')}
              description={t('kpiTarget:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.KPI_TARGET.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('kpiTarget:table.period'),
        dataIndex: 'period',
        width: 150
      },
      {
        title: t('kpiTarget:table.collaboratorLevel'),
        dataIndex: 'collaboratorLevel',
        width: 200,
        render: (_, record) =>
          record.collaboratorLevel ? (
            <Link
              to={ROUTE_PATH.COLLABORATOR_LEVEL_MANAGEMENT}
              state={{ dataFilter: { levelName: record.collaboratorLevel.levelName } }}
            >
              {record.collaboratorLevel.levelName}
            </Link>
          ) : (
            '-'
          )
      },
      {
        title: t('kpiTarget:table.targetCandidatesImported'),
        dataIndex: 'targetCandidatesImported',
        width: 180
      },
      {
        title: t('kpiTarget:table.targetCandidatesPassedRound1'),
        dataIndex: 'targetCandidatesPassedRound1',
        width: 200
      },
      {
        title: t('kpiTarget:table.targetCandidatesPassedRound2'),
        dataIndex: 'targetCandidatesPassedRound2',
        width: 200
      },
      {
        title: t('kpiTarget:table.targetCandidatesOnboarded'),
        dataIndex: 'targetCandidatesOnboarded',
        width: 200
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
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'period',
        label: t('kpiTarget:search.period')
      },
      {
        name: 'collaboratorLevelId',
        label: t('kpiTarget:search.collaboratorLevel'),
        type: SEARCH_TYPE.SELECT,
        url: COLLABORATOR_LEVEL_API.LIST,
        mapFunction: level => ({
          label: level.levelName,
          value: level.id
        })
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
        permissionKey={PERMISSION_KEY.KPI_TARGET.CREATE}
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
      />
      <EditModal
        onFinish={onFinishEdit}
        isOpen={openEdit}
        onCancel={onCancelModal}
        form={formEdit}
        editingObject={editingObject}
        loading={createMutation.isPending || updateMutation.isPending}
      />
    </>
  )
}

export default KpiTargetAdminManagement
