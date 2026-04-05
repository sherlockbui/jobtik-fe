import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import districtService, { DISTRICT_API } from '../../services/districtService'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { PROVINCE_API } from '../../services/provinceService'
import { downloadMedia, parseFilter } from '../../utils'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { useContextGlobal } from '../../hooks/useContext'
import { COUNTRY_API } from '../../services/countryService'
const DistrictAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [countryId, setCountryId] = useState(null)
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const { state, dispatch } = useContextGlobal()
  const queryClient = useQueryClient()
  useEffect(() => {
    document.title = t('district:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['districts', dataFilter],
    queryFn: () => districtService.getDistricts(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return districtService.createDistrict(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['districts'] })
        notificationApi.success({ description: t('district:message.createSuccess') })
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
      return districtService.updateDistrict(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['districts'] })
        notificationApi.success({ description: t('district:message.updateSuccess') })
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
      return districtService.deleteDistrict(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['districts'] })
        notificationApi.success({ description: t('district:message.deleteSuccess') })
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
        ...(record || {}),
        countryId: record?.province?.countryId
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
              permissionKey={PERMISSION_KEY.DISTRICT.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('district:confirm.delete.title')}
              description={t('district:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.DISTRICT.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('district:table.code'),
        dataIndex: 'code'
      },
      { title: t('district:table.name'), dataIndex: 'name' },
      {
        title: t('district:table.province'),
        dataIndex: 'province',
        width: 200,
        render: (_, record) => {
          return record.province ? (
            <Link
              to={ROUTE_PATH.PROVINCE_MANAGEMENT}
              state={{
                dataFilter: { name: record.province.name }
              }}
            >
              {record.province.name}
            </Link>
          ) : (
            '-'
          )
        }
      },
      {
        title: t('district:table.country'),
        dataIndex: 'country',
        width: 150,
        render: (_, record) => {
          return record.province && record.province.country ? (
            <Link to={ROUTE_PATH.COUNTRY_MANAGEMENT} state={{ dataFilter: { name: record.province.country.name } }}>
              {record.province.country.name}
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
        label: t('district:search.country'),
        type: SEARCH_TYPE.SELECT,
        url: COUNTRY_API.LIST,
        onSelect: value => {
          setCountryId(value)
        },
        mapFunction: country => ({ value: country.id, label: country.name })
      },
      {
        name: 'provinceId',
        label: t('district:search.province'),
        type: SEARCH_TYPE.SELECT,
        url: PROVINCE_API.LIST,
        queryParams: { countryId },
        mapFunction: province => ({ value: province.id, label: province.name })
      },
      {
        name: 'name',
        label: t('district:search.name')
      }
    ],
    [t, countryId]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    const exportUrl = `${DISTRICT_API.EXPORT}?${parseFilter(dataFilter)}`
    downloadMedia(
      exportUrl,
      t('district:export.fileName'),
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
          permissionKey={PERMISSION_KEY.DISTRICT.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.DISTRICT.EXPORT}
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

export default DistrictAdminManagement
