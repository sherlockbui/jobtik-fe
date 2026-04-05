import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space, Tooltip, Popconfirm, Tag } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import applicationService from '../../services/applicationService'
import { truncateText, shouldTruncate, generateUUID, generateClientSecret } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useLocation } from 'react-router-dom'
const ApplicationAdminManagement = () => {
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
    document.title = t('application:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['applications', dataFilter],
    queryFn: () => applicationService.getApplications(dataFilter)
  })

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['application', selectedRecordId],
    queryFn: () => applicationService.getApplicationById(selectedRecordId),
    enabled: !!selectedRecordId && (selectedAction === ACTION_TYPE.VIEW || selectedAction === ACTION_TYPE.UPDATE),
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
      setSelectedRecordId(null)
      setSelectedAction(null)
    }
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return applicationService.createApplication(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['applications'] })
        notificationApi.success({ description: t('application:message.createSuccess') })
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
      return applicationService.updateApplication(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['applications'] })
        notificationApi.success({ description: t('application:message.updateSuccess') })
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

  const updateLockMutation = useMutation({
    mutationFn: async ({ id, locked }) => {
      return applicationService.updateLock(id, locked)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['applications'] })
        notificationApi.success({
          description:
            res.data?.locked === 1 ? t('application:message.lockSuccess') : t('application:message.unlockSuccess')
        })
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
      (selectedAction === ACTION_TYPE.VIEW || selectedAction === ACTION_TYPE.UPDATE)
    ) {
      formEdit.setFieldsValue({
        actionType: selectedAction,
        ...detailData.data,
        // Convert ips from string to array for textarea
        ips: detailData.data.ips ? detailData.data.ips.split('\n').join('\n') : ''
      })
      setOpenEdit(true)
      setSelectedRecordId(null)
      setSelectedAction(null)
    }
  }, [detailData, selectedAction, formEdit])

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
        setSelectedRecordId(record.id)
        setSelectedAction(action)
      } else if (action === ACTION_TYPE.CREATE) {
        // Reset form and set action type for create
        formEdit.resetFields()
        // Auto-generate ClientID and ClientSecret
        const generatedClientId = generateUUID()
        const generatedClientSecret = generateClientSecret()
        formEdit.setFieldsValue({
          actionType: ACTION_TYPE.CREATE,
          clientId: generatedClientId,
          clientSecret: generatedClientSecret
        })
        setOpenEdit(true)
      } else {
        formEdit.setFieldsValue({
          actionType: action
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

  const onToggleLock = useCallback(
    record => {
      const newLocked = record.locked === 1 ? 0 : 1
      updateLockMutation.mutate({ id: record.id, locked: newLocked })
    },
    [updateLockMutation]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:table.action'),
        key: 'action',
        align: 'center',
        width: 150,
        render: (_, record) => {
          const isRecordLoading = isLoadingDetail && selectedRecordId === record.id
          const isLockLoading = updateLockMutation.isPending && updateLockMutation.variables?.id === record.id

          return (
            <Space>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, record)}
                title={t('common:action.view')}
                permissionKey={PERMISSION_KEY.APPLICATION.DETAIL}
                loading={isRecordLoading && selectedAction === ACTION_TYPE.VIEW}
                disabled={isRecordLoading || isLockLoading}
              />
              <ButtonActionTable
                icon={<Icon name="Edit" />}
                onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
                title={t('common:action.edit')}
                permissionKey={PERMISSION_KEY.APPLICATION.UPDATE}
                loading={isRecordLoading && selectedAction === ACTION_TYPE.UPDATE}
                disabled={isRecordLoading || isLockLoading}
              />
              <Popconfirm
                title={
                  record.locked === 1 ? t('application:confirm.unlock.title') : t('application:confirm.lock.title')
                }
                description={
                  record.locked === 1
                    ? t('application:confirm.unlock.description')
                    : t('application:confirm.lock.description')
                }
                onConfirm={() => onToggleLock(record)}
                okText={t('common:action.confirm')}
                cancelText={t('common:action.cancel')}
                disabled={isRecordLoading || isLockLoading}
              >
                <ButtonActionTable
                  icon={record.locked === 1 ? <Icon name="Unlock" /> : <Icon name="Lock" />}
                  title={record.locked === 1 ? t('common:action.unlock') : t('common:action.lock')}
                  permissionKey={PERMISSION_KEY.APPLICATION.UPDATE_LOCK}
                  loading={isLockLoading}
                  disabled={isRecordLoading || isLockLoading}
                />
              </Popconfirm>
            </Space>
          )
        }
      },
      {
        title: t('application:table.name'),
        dataIndex: 'name',
        width: 200
      },
      {
        title: t('application:table.url'),
        dataIndex: 'url',
        width: 250,
        render: text => {
          if (!text) return ''
          const maxLength = 40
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
        title: t('application:table.clientId'),
        dataIndex: 'clientId',
        width: 200,
        render: text => {
          if (!text) return ''
          const maxLength = 30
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
        title: t('application:table.platform'),
        dataIndex: 'platform',
        width: 150
      },
      {
        title: t('application:table.locked'),
        dataIndex: 'locked',
        align: 'center',
        width: 150,
        render: (_, record) => {
          return record.locked === 1 ? (
            <Tag color="error">{t('application:status.locked')}</Tag>
          ) : (
            <Tag color="processing">{t('application:status.active')}</Tag>
          )
        }
      },
      {
        title: t('application:table.note'),
        dataIndex: 'note',
        width: 200,
        render: text => {
          if (!text) return ''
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
      }
    ],
    [t, onAction, onToggleLock, isLoadingDetail, selectedRecordId, selectedAction, updateLockMutation]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'name',
        label: t('application:search.name')
      },
      {
        name: 'platform',
        label: t('application:search.platform')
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
        permissionKey={PERMISSION_KEY.APPLICATION.CREATE}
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
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default ApplicationAdminManagement
