import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import departmentService, { DEPARTMENT_API } from '../../services/departmentService'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useLocation } from 'react-router-dom'
import { downloadMedia, parseFilter } from '../../utils'
const DepartmentAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { state, dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('department:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['departments', dataFilter],
    queryFn: () => departmentService.getDepartments(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return departmentService.createDepartment(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['departments'] })
        notificationApi.success({ description: t('department:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => {
      return departmentService.updateDepartment(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['departments'] })
        notificationApi.success({ description: t('department:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return departmentService.deleteDepartment(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['departments'] })
        notificationApi.success({ description: t('department:message.deleteSuccess') })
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
        title: t('common:table.action'),
        key: 'action',
        align: 'center',
        render: (_, record) => (
          <Space>
            <ButtonActionTable
              icon={<Icon name="Edit" />}
              onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
              title={t('common:action.edit')}
              permissionKey={PERMISSION_KEY.DEPARTMENT.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('department:confirm.delete.title')}
              description={t('department:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.DEPARTMENT.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('department:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('department:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('common:table.note'),
        dataIndex: 'description',
        width: 250,
        ellipsis: true
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'code',
        label: t('department:search.code')
      },
      {
        name: 'name',
        label: t('department:search.name')
      }
    ],
    [t]
  )
  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    const exportUrl = `${DEPARTMENT_API.EXPORT}?${parseFilter(dataFilter || {})}`
    downloadMedia(
      exportUrl,
      t('department:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notificationApi.error({ description: t(err) })
      }
    )
  }, [t, dispatch, dataFilter, notificationApi])

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          title={t('common:action.create')}
          text={t('common:action.create')}
          icon={<Icon name="Plus" />}
          onClick={() => onAction(ACTION_TYPE.CREATE, null)}
          variant="solid"
          permissionKey={PERMISSION_KEY.DEPARTMENT.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.DEPARTMENT.EXPORT}
        />
      </>
    ),
    [t, onAction, onExport, state.isLoadingButton]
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
        isAuditTrail
        extra={renderExtra}
      />
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default DepartmentAdminManagement
