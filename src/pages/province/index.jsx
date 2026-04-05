import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import provinceService, { PROVINCE_API } from '../../services/provinceService'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE } from '../../utils/constants'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { COUNTRY_API } from '../../services/countryService'
import { downloadMedia, parseFilter } from '../../utils'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { useContextGlobal } from '../../hooks/useContext'
const ProvinceAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { state, dispatch } = useContextGlobal()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('province:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['provinces', dataFilter],
    queryFn: () => provinceService.getProvinces(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return provinceService.createProvince(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['provinces'] })
        notificationApi.success({ description: t('province:message.createSuccess') })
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
      return provinceService.updateProvince(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['provinces'] })
        notificationApi.success({ description: t('province:message.updateSuccess') })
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
      return provinceService.deleteProvince(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['provinces'] })
        notificationApi.success({ description: t('province:message.deleteSuccess') })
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
              permissionKey={PERMISSION_KEY.PROVINCE.UPDATE}
            />
            <ButtonConfirmDelete
              onConfirm={() => onDelete(record)}
              loading={deleteMutation.isPending}
              title={t('province:confirm.delete.title')}
              description={t('province:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.PROVINCE.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('province:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('province:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('province:table.country'),
        dataIndex: 'country',
        width: 150,
        render: (_, record) => {
          return record.country ? (
            <Link to={ROUTE_PATH.COUNTRY_MANAGEMENT} state={{ dataFilter: { name: record.country.name } }}>
              {record.country.name}
            </Link>
          ) : (
            '-'
          )
        }
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'countryId',
        label: t('province:search.country'),
        type: SEARCH_TYPE.SELECT,
        url: COUNTRY_API.LIST,
        mapFunction: country => ({ value: country.id, label: country.name })
      },
      {
        name: 'name',
        label: t('province:search.name')
      }
    ],
    [t]
  )
  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${PROVINCE_API.EXPORT}?${parseFilter(dataFilter)}`,
      t('province:export.fileName'),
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
          permissionKey={PERMISSION_KEY.PROVINCE.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.PROVINCE.EXPORT}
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
        isAuditTrail={true}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        extra={renderExtra}
      />
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default ProvinceAdminManagement
