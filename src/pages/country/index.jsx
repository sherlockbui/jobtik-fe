import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import countryService, { COUNTRY_API } from '../../services/countryService'
import { downloadMedia, parseFilter } from '../../utils'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { useContextGlobal } from '../../hooks/useContext'
import { useLocation } from 'react-router-dom'
const CountryAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { state, dispatch } = useContextGlobal()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('country:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['countries', dataFilter],
    queryFn: () => countryService.getCountries(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return countryService.createCountry(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['countries'] })
        notificationApi.success({ description: t('country:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.response?.data?.message) })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => {
      return countryService.updateCountry(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['countries'] })
        notificationApi.success({ description: t('country:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.response?.data?.message) })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return countryService.deleteCountry(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['countries'] })
        notificationApi.success({ description: t('country:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.response?.data?.message) })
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
    [createMutation, updateMutation]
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

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    const exportUrl = `${COUNTRY_API.EXPORT}?${parseFilter(dataFilter)}`
    downloadMedia(
      exportUrl,
      t('country:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notificationApi.error({ description: t(err) })
      }
    )
  }, [dataFilter, t, dispatch, notificationApi])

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
              permissionKey={PERMISSION_KEY.COUNTRY.UPDATE}
            />
            <ButtonConfirmDelete
              onConfirm={() => onDelete(record)}
              loading={deleteMutation.isPending}
              title={t('country:confirm.delete.title')}
              description={t('country:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.COUNTRY.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('country:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('country:table.name'),
        dataIndex: 'name'
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'code',
        label: t('country:search.code')
      },
      {
        name: 'name',
        label: t('country:search.name')
      }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          title={t('common:action.create')}
          text={t('common:action.create')}
          icon={<Icon name="Plus" />}
          onClick={() => onAction(ACTION_TYPE.CREATE, null)}
          variant="solid"
          permissionKey={PERMISSION_KEY.COUNTRY.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.COUNTRY.EXPORT}
        />
      </>
    ),
    [t, onAction, onExport, state.isLoadingButton]
  )

  return (
    <>
      <Table
        isAuditTrail={true}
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

export default CountryAdminManagement
