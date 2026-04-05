import Table from '../../components/table/Table'
import { App, Space, Tooltip } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, HTTP_STATUS, SEARCH_TYPE, CUSTOMER_TYPE, BASE_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import StatusTag from '../../components/tags/StatusTag'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import electronicContractTemplateService from '../../services/electronicContractTemplateService'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useLocation, useNavigate } from 'react-router-dom'
import { formatNumber, truncateText, shouldTruncate } from '../../utils'
import { ROUTE_PATH } from '../../routes/routePath'
const ElectronicContractTemplateManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    document.title = t('electronicContractTemplate:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['electronicContractTemplates', dataFilter],
    queryFn: () => electronicContractTemplateService.getElectronicContractTemplates(dataFilter)
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return electronicContractTemplateService.deleteElectronicContractTemplate(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['electronicContractTemplates'] })
        notificationApi.success({
          description: t('electronicContractTemplate:message.deleteSuccess')
        })
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onAction = useCallback(
    (action, record) => {
      if (action === ACTION_TYPE.CREATE) {
        navigate(ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_CREATE)
      } else if (action === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_EDIT.replace(':id', record.id))
      } else if (action === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_VIEW.replace(':id', record.id))
      }
    },
    [navigate]
  )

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
              permissionKey={PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              disabled={record.numberOfContracts > 0}
              title={t('electronicContractTemplate:confirm.delete.title')}
              description={t('electronicContractTemplate:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.DELETE}
            />
          </Space>
        )
      },
      {
        title: t('electronicContractTemplate:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('electronicContractTemplate:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('electronicContractTemplate:table.customerType'),
        dataIndex: 'customerType',
        width: 150,
        render: (_, record) => {
          return t(`electronicContractTemplate:form.customerType.${record.customerType}`)
        }
      },
      {
        title: t('common:table.note'),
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
      },
      {
        title: t('electronicContractTemplate:table.numberOfContracts'),
        dataIndex: 'numberOfContracts',
        width: 150,
        render: (_, record) => formatNumber(record.numberOfContracts)
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'code',
        label: t('electronicContractTemplate:search.code')
      },
      {
        name: 'name',
        label: t('electronicContractTemplate:search.name')
      },
      {
        name: 'customerType',
        label: t('electronicContractTemplate:search.customerType'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(CUSTOMER_TYPE).map(key => ({
          value: key,
          label: t(`electronicContractTemplate:form.customerType.${key}`)
        }))
      },
      {
        name: 'status',
        label: t('common:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_STATUS.map((ele, index) => {
          return {
            label: t(ele),
            value: index
          }
        })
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
        permissionKey={PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.CREATE}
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
    </>
  )
}

export default ElectronicContractTemplateManagement
