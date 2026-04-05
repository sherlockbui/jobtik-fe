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
import communeService, { COMMUNE_API } from '../../services/communeService'
import { Link, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { DISTRICT_API } from '../../services/districtService'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { downloadMedia, parseFilter } from '../../utils'
import { useContextGlobal } from '../../hooks/useContext'
import { COUNTRY_API } from '../../services/countryService'
import { PROVINCE_API } from '../../services/provinceService'
const CommuneAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [countryId, setCountryId] = useState(null)
  const [provinceId, setProvinceId] = useState(null)
  const { state, dispatch } = useContextGlobal()
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('commune:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['communes', dataFilter],
    queryFn: () => communeService.getCommunes(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return communeService.createCommune(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['communes'] })
        notificationApi.success({ description: t('commune:message.createSuccess') })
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
      return communeService.updateCommune(id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['communes'] })
        notificationApi.success({ description: t('commune:message.updateSuccess') })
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
      return communeService.deleteCommune(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['communes'] })
        notificationApi.success({ description: t('commune:message.deleteSuccess') })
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
        countryId: record?.district?.province?.countryId,
        provinceId: record?.district?.provinceId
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
              permissionKey={PERMISSION_KEY.COMMUNE.UPDATE}
            />
            <ButtonConfirmDelete
              onConfirm={() => onDelete(record)}
              loading={deleteMutation.isPending}
              title={t('commune:confirm.delete.title')}
              description={t('commune:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.COMMUNE.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('commune:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('commune:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('commune:table.district'),
        dataIndex: 'district',
        width: 200,
        render: (_, record) => {
          return (
            record.district && (
              <Link to={ROUTE_PATH.DISTRICT_MANAGEMENT} state={{ dataFilter: { name: record.district.name } }}>
                {record.district.name}
              </Link>
            )
          )
        }
      },
      {
        title: t('commune:table.province'),
        dataIndex: 'province',
        width: 200,
        render: (_, record) => {
          return (
            record.district &&
            record.district.province && (
              <Link to={ROUTE_PATH.PROVINCE_MANAGEMENT} state={{ dataFilter: { name: record.district.province.name } }}>
                {record.district.province.name}
              </Link>
            )
          )
        }
      },
      {
        title: t('commune:table.country'),
        dataIndex: 'country',
        width: 200,
        render: (_, record) => {
          return (
            record.district &&
            record.district.province &&
            record.district.province.country && (
              <Link
                to={ROUTE_PATH.COUNTRY_MANAGEMENT}
                state={{ dataFilter: { name: record.district.province.country.name } }}
              >
                {record.district.province.country.name}
              </Link>
            )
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
        label: t('commune:search.country'),
        type: SEARCH_TYPE.SELECT,
        onSelect: value => {
          setCountryId(value)
        },
        url: COUNTRY_API.LIST,
        mapFunction: country => ({ value: country.id, label: country.name })
      },
      {
        name: 'provinceId',
        label: t('commune:search.province'),
        type: SEARCH_TYPE.SELECT,
        onSelect: value => {
          setProvinceId(value)
        },
        url: PROVINCE_API.LIST,
        queryParams: { countryId },
        mapFunction: province => ({ value: province.id, label: province.name })
      },
      {
        name: 'districtId',
        label: t('commune:search.district'),
        type: SEARCH_TYPE.SELECT,
        url: DISTRICT_API.LIST,
        queryParams: { provinceId, countryId },
        mapFunction: district => ({ value: district.id, label: district.name })
      },
      {
        name: 'name',
        label: t('commune:search.name')
      }
    ],
    [t, countryId, provinceId]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    const exportUrl = `${COMMUNE_API.EXPORT}?${parseFilter(dataFilter)}`
    downloadMedia(
      exportUrl,
      t('commune:export.fileName'),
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
          permissionKey={PERMISSION_KEY.COMMUNE.CREATE}
        />
        <ButtonActionTable
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          loading={state.isLoadingButton}
          permissionKey={PERMISSION_KEY.COMMUNE.EXPORT}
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
        isAuditTrail={true}
        extra={renderExtra}
      />
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </>
  )
}

export default CommuneAdminManagement
