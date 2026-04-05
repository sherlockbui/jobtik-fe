import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space, Tooltip } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, SEARCH_TYPE, HTTP_STATUS, BASE_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import StatusTag from '../../components/tags/StatusTag'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import workingTypeService, { WORKING_TYPE_API } from '../../services/workingTypeService'
import { truncateText, shouldTruncate, downloadMedia, parseFilter } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useLocation } from 'react-router-dom'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
const WorkingTypeAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { state, dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('workingType:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['workingTypes', dataFilter],
    queryFn: () => workingTypeService.getWorkingTypes(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return workingTypeService.createWorkingType(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['workingTypes'] })
        notificationApi.success({ description: t('workingType:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => {
      return workingTypeService.updateWorkingType(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['workingTypes'] })
        notificationApi.success({ description: t('workingType:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return workingTypeService.deleteWorkingType(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['workingTypes'] })
        notificationApi.success({ description: t('workingType:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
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
              permissionKey={PERMISSION_KEY.WORKING_TYPE.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('workingType:confirm.delete.title')}
              description={t('workingType:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.WORKING_TYPE.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('workingType:table.workingTypeCode'),
        dataIndex: 'workingTypeCode'
      },
      {
        title: t('workingType:table.workingTypeName'),
        dataIndex: 'workingTypeName'
      },
      {
        title: t('workingType:table.note'),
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
        name: 'workingTypeCode',
        label: t('workingType:search.workingTypeCode')
      },
      {
        name: 'workingTypeName',
        label: t('workingType:search.workingTypeName')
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
      `${WORKING_TYPE_API.EXPORT}?${parseFilter(dataFilter || {})}`,
      t('workingType:export.fileName'),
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
          permissionKey={PERMISSION_KEY.WORKING_TYPE.CREATE}
        />
        <ButtonActionTable
          loading={state?.isLoadingButton}
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          permissionKey={PERMISSION_KEY.WORKING_TYPE.EXPORT}
        />
      </>
    ),
    [t, onAction, onExport, state?.isLoadingButton]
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
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default WorkingTypeAdminManagement
