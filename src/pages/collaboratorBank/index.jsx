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
import collaboratorBankService from '../../services/collaboratorBankService'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { COLLABORATOR_API } from '../../services/collaboratorService'
const CollaboratorBankAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('collaboratorBank:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['collaboratorBanks', dataFilter],
    queryFn: () => collaboratorBankService.getCollaboratorBanks(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return collaboratorBankService.createCollaboratorBank(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorBanks'] })
        notificationApi.success({ description: t('collaboratorBank:message.createSuccess') })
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
      return collaboratorBankService.updateCollaboratorBank(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorBanks'] })
        notificationApi.success({ description: t('collaboratorBank:message.updateSuccess') })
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
      return collaboratorBankService.deleteCollaboratorBank(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorBanks'] })
        notificationApi.success({ description: t('collaboratorBank:message.deleteSuccess') })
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
              icon={<Icon name="Eye" />}
              onClick={() => onAction(ACTION_TYPE.VIEW, record)}
              title={t('common:action.view')}
            />
            <ButtonActionTable
              icon={<Icon name="Edit" />}
              onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
              title={t('common:action.edit')}
              permissionKey={PERMISSION_KEY.COLLABORATOR_BANK.UPDATE}
            />
            <ButtonConfirmDelete
              onConfirm={() => onDelete(record)}
              loading={deleteMutation.isPending}
              title={t('collaboratorBank:confirm.delete.title')}
              description={t('collaboratorBank:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.COLLABORATOR_BANK.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('collaboratorBank:table.collaborator'),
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
        title: t('collaboratorBank:table.bankName'),
        dataIndex: 'bank',
        width: 200,
        render: (_, record) => {
          if (!record.bank) return '-'
          return (
            <Link
              to={ROUTE_PATH.BANK_MANAGEMENT}
              state={{
                dataFilter: {
                  bankName: record.bank.bankName
                }
              }}
            >
              {record.bank.bankName}
            </Link>
          )
        }
      },
      {
        title: t('collaboratorBank:table.accountName'),
        dataIndex: 'bankName',
        width: 200
      },
      {
        title: t('collaboratorBank:table.accountNumber'),
        dataIndex: 'bankAccountNumber',
        width: 200
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'collaboratorId',
        label: t('collaboratorBank:search.collaborator'),
        type: SEARCH_TYPE.SELECT,
        url: COLLABORATOR_API.LIST,
        filterName: 'fullName',
        mapFunction: collaborator => ({
          label: `${collaborator.fullName}`,
          value: collaborator.id
        })
      },
      {
        name: 'bankAccountNumber',
        label: t('collaboratorBank:search.accountNumber'),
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
        permissionKey={PERMISSION_KEY.COLLABORATOR_BANK.CREATE}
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
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default CollaboratorBankAdminManagement
