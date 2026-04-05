import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE, BASE_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import bankService, { BANK_API } from '../../services/bankService'
import { useLocation } from 'react-router-dom'
import { downloadMedia, getAbsoluteMediaUrl, parseFilter } from '../../utils'
import ImagePopover from '../../components/ImagePopover'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import StatusTag from '../../components/tags/StatusTag'
const BankAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const { state, dispatch } = useContextGlobal()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('bank:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['banks', dataFilter],
    queryFn: () => bankService.getBanks(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return bankService.createBank(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['banks'] })
        notificationApi.success({ description: t('bank:message.createSuccess') })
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
      return bankService.updateBank(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['banks'] })
        notificationApi.success({ description: t('bank:message.updateSuccess') })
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
      return bankService.deleteBank(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['banks'] })
        notificationApi.success({ description: t('bank:message.deleteSuccess') })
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
      const formValues = {
        actionType: action,
        ...(record || {}),
        status: record?.status ?? 1
      }

      // Convert logo URL to fileList format for ImageUpload component (getLastMediaUrl from API)
      if (record?.logo) {
        const logoUrl = getAbsoluteMediaUrl(record.logo)
        formValues.logo = [
          {
            uid: '-1',
            name: 'logo',
            status: 'done',
            url: logoUrl
          }
        ]
      } else {
        formValues.logo = []
      }

      formEdit.setFieldsValue(formValues)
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
              permissionKey={PERMISSION_KEY.BANK.UPDATE}
            />
            {record?.logo ? (
              <ImagePopover
                imageUrl={getAbsoluteMediaUrl(record.logo)}
                alt={record.shortName || record.fullName}
                placement="top"
                trigger="click"
                maxWidth={300}
                maxHeight={300}
              >
                <ButtonActionTable icon={<Icon name="Image" />} title={t('common:action.view')} />
              </ImagePopover>
            ) : null}
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('bank:confirm.delete.title')}
              description={t('bank:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.BANK.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('bank:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('bank:table.shortName'),
        dataIndex: 'shortName'
      },
      {
        title: t('bank:table.fullName'),
        dataIndex: 'fullName',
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
        name: 'code',
        label: t('bank:search.code')
      },
      {
        name: 'shortName',
        label: t('bank:search.shortName')
      },
      {
        name: 'fullName',
        label: t('bank:search.fullName')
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
      `${BANK_API.EXPORT}?${parseFilter(dataFilter)}`,
      t('bank:export.fileName'),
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
          permissionKey={PERMISSION_KEY.BANK.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.BANK.EXPORT}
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
        isAuditTrail={true}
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

export default BankAdminManagement
