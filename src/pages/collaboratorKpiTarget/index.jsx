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
import collaboratorKpiTargetService from '../../services/collaboratorKpiTargetService'
import { formatDateTime } from '../../utils/timezone'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { COLLABORATOR_API } from '../../services/collaboratorService'
const CollaboratorKpiTargetAdminManagement = () => {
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
    document.title = t('collaboratorKpiTarget:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['collaboratorKpiTargets', dataFilter],
    queryFn: () => collaboratorKpiTargetService.getCollaboratorKpiTargets(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return collaboratorKpiTargetService.createCollaboratorKpiTarget(form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorKpiTargets'] })
        notificationApi.success({ description: t('collaboratorKpiTarget:message.createSuccess') })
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
      return collaboratorKpiTargetService.updateCollaboratorKpiTarget(id, form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorKpiTargets'] })
        notificationApi.success({ description: t('collaboratorKpiTarget:message.updateSuccess') })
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
      return collaboratorKpiTargetService.deleteCollaboratorKpiTarget(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorKpiTargets'] })
        notificationApi.success({
          description: t('collaboratorKpiTarget:message.deleteSuccess')
        })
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
              permissionKey={PERMISSION_KEY.COLLABORATOR_KPI_TARGET.UPDATE}
            />
            <ButtonConfirmDelete
              onConfirm={() => onDelete(record)}
              loading={deleteMutation.isPending}
              title={t('collaboratorKpiTarget:confirm.delete.title')}
              description={t('collaboratorKpiTarget:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.COLLABORATOR_KPI_TARGET.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('collaboratorKpiTarget:table.collaborator'),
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
        title: t('collaboratorKpiTarget:table.period'),
        dataIndex: 'period',
        width: 150,
        render: (_, record) => {
          if (!record.kpiTarget) return '-'
          return (
            <Link to={ROUTE_PATH.KPI_TARGET_MANAGEMENT} state={{ dataFilter: { period: record.kpiTarget.period } }}>
              {record.kpiTarget.period}
            </Link>
          )
        }
      },
      {
        title: t('collaboratorKpiTarget:table.targetCandidatesImported'),
        dataIndex: 'targetCandidatesImported',
        width: 200,
        render: (_, record) => record.kpiTarget?.targetCandidatesImported || '-'
      },
      {
        title: t('collaboratorKpiTarget:table.targetCandidatesOnboarded'),
        dataIndex: 'targetCandidatesOnboarded',
        width: 200,
        render: (_, record) => record.kpiTarget?.targetCandidatesOnboarded || '-'
      },
      {
        title: t('common:field.createdAt'),
        dataIndex: 'createdAt',
        width: 180,
        render: (_, record) => formatDateTime(record.createdAt)
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'collaboratorId',
        label: t('collaboratorKpiTarget:search.collaborator'),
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
        label: t('collaboratorKpiTarget:search.period'),
        type: SEARCH_TYPE.INPUT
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
        permissionKey={PERMISSION_KEY.COLLABORATOR_KPI_TARGET.CREATE}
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

export default CollaboratorKpiTargetAdminManagement
