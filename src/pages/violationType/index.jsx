import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space, Tooltip } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE, BASE_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import StatusTag from '../../components/tags/StatusTag'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import violationTypeService from '../../services/violationTypeService'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { truncateText, shouldTruncate } from '../../utils'
import { useLocation } from 'react-router-dom'
const ViolationTypeManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('violationType:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['violationTypes', dataFilter],
    queryFn: () => violationTypeService.getViolationTypes(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return violationTypeService.createViolationType(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['violationTypes'] })
        notificationApi.success({ description: t('violationType:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => {
      return violationTypeService.updateViolationType(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['violationTypes'] })
        notificationApi.success({ description: t('violationType:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return violationTypeService.deleteViolationType(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['violationTypes'] })
        notificationApi.success({ description: t('violationType:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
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
        ...(record || {}),
        status: record?.status ?? 1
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
              permissionKey={PERMISSION_KEY.VIOLATION_TYPE.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('violationType:confirm.delete.title')}
              description={t('violationType:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.VIOLATION_TYPE.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('violationType:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('violationType:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('common:table.note'),
        dataIndex: 'description',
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
        render: (_, record) => {
          return <StatusTag status={record.status} />
        }
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'code',
        label: t('violationType:search.code')
      },
      {
        name: 'name',
        label: t('violationType:search.name')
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
        permissionKey={PERMISSION_KEY.VIOLATION_TYPE.CREATE}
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
        isAuditTrail
        searchHeaders={searchHeaders}
        extra={renderExtra}
      />
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default ViolationTypeManagement
