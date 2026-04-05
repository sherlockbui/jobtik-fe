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
import collaboratorViolationService from '../../services/collaboratorViolationService'
import { formatDateTime, convertStringToDateTime } from '../../utils/timezone'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { COLLABORATOR_API } from '../../services/collaboratorService'
const CollaboratorViolationAdminManagement = () => {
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
    document.title = t('collaboratorViolation:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['collaboratorViolations', dataFilter],
    queryFn: () => collaboratorViolationService.getCollaboratorViolations(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return collaboratorViolationService.createCollaboratorViolation(form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorViolations'] })
        notificationApi.success({ description: t('collaboratorViolation:message.createSuccess') })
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
      return collaboratorViolationService.updateCollaboratorViolation(id, form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorViolations'] })
        notificationApi.success({ description: t('collaboratorViolation:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.response?.data?.message) })
    },
    onSettled: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return collaboratorViolationService.deleteCollaboratorViolation(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorViolations'] })
        notificationApi.success({ description: t('collaboratorViolation:message.deleteSuccess') })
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
      if (form.violationId) {
        updateMutation.mutate({ id: form.violationId, form })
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
        ...(record || {}),
        handledAt: convertStringToDateTime(record?.handledAt)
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
      deleteMutation.mutate(record.violationId)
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
              permissionKey={PERMISSION_KEY.COLLABORATOR_VIOLATION.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('collaboratorViolation:confirm.delete.title')}
              description={t('collaboratorViolation:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.COLLABORATOR_VIOLATION.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('collaboratorViolation:table.collaborator'),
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
        title: t('collaboratorViolation:table.violationType'),
        dataIndex: 'violationType',
        width: 150,
        render: (_, record) => {
          return t(`collaboratorViolation:violationType.${record.violationType}`)
        }
      },
      {
        title: t('collaboratorViolation:table.note'),
        dataIndex: 'description',
        width: 300,
        ellipsis: true
      },
      {
        title: t('collaboratorViolation:table.handledBy'),
        dataIndex: 'handledBy',
        width: 150
      },
      {
        title: t('collaboratorViolation:table.handledAt'),
        dataIndex: 'handledAt',
        width: 180,
        render: (_, record) => {
          return formatDateTime(record.handledAt)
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
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'collaboratorId',
        label: t('collaboratorViolation:search.collaborator'),
        type: SEARCH_TYPE.SELECT,
        url: COLLABORATOR_API.LIST,
        filterName: 'fullName',
        mapFunction: collaborator => ({
          label: `${collaborator.fullName}`,
          value: collaborator.id
        })
      },
      {
        name: 'violationType',
        label: t('collaboratorViolation:search.violationType'),
        type: SEARCH_TYPE.SELECT,
        options: [
          { label: t('collaboratorViolation:violationType.FRAUD'), value: 'FRAUD' },
          {
            label: t('collaboratorViolation:violationType.LATE_PAYMENT'),
            value: 'LATE_PAYMENT'
          },
          {
            label: t('collaboratorViolation:violationType.MISCONDUCT'),
            value: 'MISCONDUCT'
          }
        ]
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
        permissionKey={PERMISSION_KEY.COLLABORATOR_VIOLATION.CREATE}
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
      />
    </>
  )
}

export default CollaboratorViolationAdminManagement
