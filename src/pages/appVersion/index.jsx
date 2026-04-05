import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, PLATFORM, SEARCH_TYPE } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import appVersionService from '../../services/appVersionService'
import { formatDateTime } from '../../utils/timezone'
import { useLocation } from 'react-router-dom'
const AppVersionAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const [selectedRecordId, setSelectedRecordId] = useState(null)
  const [selectedAction, setSelectedAction] = useState(null)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('appVersion:management.title')
  }, [t])

  const {
    data: dataTable,
    isLoading,
    isFetching
  } = useQuery({
    queryKey: ['appVersions', dataFilter],
    queryFn: () => appVersionService.getAppVersions(dataFilter)
  })

  const {
    data: detailData,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail
  } = useQuery({
    queryKey: ['appVersion', selectedRecordId],
    queryFn: () => appVersionService.getAppVersionById(selectedRecordId),
    enabled: !!selectedRecordId && (selectedAction === ACTION_TYPE.VIEW || selectedAction === ACTION_TYPE.UPDATE),
    staleTime: 0,
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
      setSelectedRecordId(null)
      setSelectedAction(null)
    }
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return appVersionService.createAppVersion(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['appVersions'] })
        queryClient.refetchQueries({ queryKey: ['appVersions'] })
        notificationApi.success({ description: t('appVersion:message.createSuccess') })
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
      return appVersionService.updateAppVersion(id, form)
    },
    onSuccess: (res, variables) => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['appVersions'] })
        queryClient.refetchQueries({ queryKey: ['appVersions'] })
        queryClient.invalidateQueries({ queryKey: ['appVersion', variables.id] })
        notificationApi.success({ description: t('appVersion:message.updateSuccess') })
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
      return appVersionService.deleteAppVersion(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['appVersions'] })
        notificationApi.success({ description: t('appVersion:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  useEffect(() => {
    if (
      detailData?.data &&
      detailData?.status === HTTP_STATUS.OK &&
      !isFetchingDetail &&
      (selectedAction === ACTION_TYPE.VIEW || selectedAction === ACTION_TYPE.UPDATE)
    ) {
      formEdit.setFieldsValue({
        actionType: selectedAction,
        ...detailData.data
      })
      setSelectedRecordId(null)
      setSelectedAction(null)
    }
  }, [detailData, selectedAction, formEdit, isFetchingDetail])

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
      if (action === ACTION_TYPE.VIEW || action === ACTION_TYPE.UPDATE) {
        formEdit.setFieldsValue({ actionType: action, id: record?.id })
        setSelectedRecordId(record.id)
        setSelectedAction(action)
        setOpenEdit(true)
      } else {
        formEdit.setFieldsValue({
          actionType: action,
          ...(record || {})
        })
        setOpenEdit(true)
      }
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
        width: 100,
        render: (_, record) => {
          const isRecordLoading = isFetchingDetail && selectedRecordId === record.id
          return (
            <Space>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, record)}
                title={t('common:action.view')}
                permissionKey={PERMISSION_KEY.APP_VERSION.DETAIL}
                loading={isRecordLoading && selectedAction === ACTION_TYPE.VIEW}
                disabled={deleteMutation.isPending}
              />
              <ButtonActionTable
                icon={<Icon name="Edit" />}
                onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
                title={t('common:action.edit')}
                permissionKey={PERMISSION_KEY.APP_VERSION.UPDATE}
                loading={isRecordLoading && selectedAction === ACTION_TYPE.UPDATE}
                disabled={isRecordLoading || deleteMutation.isPending}
              />
              <ButtonConfirmDelete
                loading={deleteMutation.isPending}
                onConfirm={() => onDelete(record)}
                title={t('appVersion:confirm.delete.title')}
                description={t('appVersion:confirm.delete.description')}
                permissionKey={PERMISSION_KEY.APP_VERSION.DELETE}
                disabled={isRecordLoading || deleteMutation.isPending}
              />
            </Space>
          )
        }
      },
      {
        title: t('appVersion:table.version'),
        dataIndex: 'version',
        width: 150
      },
      {
        title: t('appVersion:table.platform'),
        dataIndex: 'platform',
        width: 150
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
    [t, onAction, onDelete, isLoadingDetail, selectedAction, deleteMutation, selectedRecordId]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'version',
        label: t('appVersion:search.version')
      },
      {
        name: 'platform',
        label: t('appVersion:search.platform'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(PLATFORM).map(key => ({ value: key, label: key }))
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
        permissionKey={PERMISSION_KEY.APP_VERSION.CREATE}
      />
    ),
    [t, onAction]
  )

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isLoading || isFetching}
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
        submitLoading={createMutation.isPending || updateMutation.isPending}
        loadingDetail={!!selectedRecordId && isFetchingDetail}
        selectedAction={selectedAction}
      />
    </>
  )
}

export default AppVersionAdminManagement
