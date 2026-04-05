import Table from '../../components/table/Table'
import { App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { BASE_STATUS, RECRUITMENT_PROCESS_STAGE, SEARCH_TYPE } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import recruitmentProcessService, { RECRUITMENT_PROCESS_API } from '../../services/recruitmentProcessService'
import { downloadMedia, parseFilter } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useLocation, useNavigate } from 'react-router-dom'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { ROUTE_PATH } from '../../routes/routePath'
import CheckTag from '../../components/tags/CheckTag'
import StatusTag from '../../components/tags/StatusTag'
const RecruitmentProcessAdminManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter)
  const { t } = useTranslation()
  const { state, dispatch } = useContextGlobal()
  const { notification } = App.useApp()
  useEffect(() => {
    document.title = t('recruitmentProcess:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['recruitmentProcesses', dataFilter],
    queryFn: () => recruitmentProcessService.getPage(dataFilter)
  })

  const onAction = useCallback(
    (action, record) => {
      if (action === 'VIEW') {
        navigate(ROUTE_PATH.RECRUITMENT_PROCESS_VIEW.replace(':id', String(record.id)), {
          state: { dataFilter }
        })
      } else {
        navigate(ROUTE_PATH.RECRUITMENT_PROCESS_EDIT.replace(':id', String(record.id)), {
          state: { dataFilter }
        })
      }
    },
    [navigate, dataFilter]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:label.action'),
        key: 'action',
        align: 'center',
        render: (_, record) => (
          <Space>
            <ButtonActionTable
              icon={<Icon name="Eye" />}
              onClick={() => onAction('VIEW', record)}
              title={t('common:action.view')}
              permissionKey={PERMISSION_KEY.RECRUITMENT_PROCESS.DETAIL}
            />
            <ButtonActionTable
              icon={<Icon name="Edit" />}
              onClick={() => onAction('EDIT', record)}
              title={t('common:action.edit')}
              permissionKey={PERMISSION_KEY.RECRUITMENT_PROCESS.UPDATE}
            />
          </Space>
        )
      },
      {
        title: t('recruitmentProcess:table.processCode'),
        dataIndex: 'processCode',
        width: 140
      },
      {
        title: t('recruitmentProcess:table.processName'),
        dataIndex: 'processName',
        width: 180
      },
      {
        title: t('recruitmentProcess:table.stage'),
        dataIndex: 'stage',
        width: 140,
        render: (_, record) => t(`recruitmentProcess:stage.${record.stage}`)
      },
      {
        title: t('recruitmentProcess:table.pass'),
        dataIndex: 'hasPass',
        width: 70,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasPass} />
      },
      {
        title: t('recruitmentProcess:table.fail'),
        dataIndex: 'hasFail',
        width: 70,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasFail} />
      },
      {
        title: t('recruitmentProcess:table.backup'),
        dataIndex: 'hasBackup',
        width: 80,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasBackup} />
      },
      {
        title: t('recruitmentProcess:table.cancel'),
        dataIndex: 'hasCancel',
        width: 80,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasCancel} />
      },
      {
        title: t('recruitmentProcess:table.error'),
        dataIndex: 'hasError',
        width: 80,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasError} />
      },
      {
        title: t('recruitmentProcess:table.missedCall'),
        dataIndex: 'hasMissedCall',
        width: 90,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasMissedCall} />
      },
      {
        title: t('recruitmentProcess:table.waiting'),
        dataIndex: 'hasWaiting',
        width: 100,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasWaiting} />
      },
      {
        title: t('recruitmentProcess:table.offboard'),
        dataIndex: 'hasOffboard',
        width: 90,
        align: 'center',
        render: (_, record) => <CheckTag value={record.hasOffboard} />
      },
      {
        title: t('recruitmentProcess:table.note'),
        dataIndex: 'note',
        width: 180
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => <StatusTag status={record.status} />
      }
    ],
    [t, onAction]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'stage',
        label: t('recruitmentProcess:table.stage'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(RECRUITMENT_PROCESS_STAGE).map(key => ({
          value: key,
          label: t(`recruitmentProcess:stage.${key}`)
        }))
      },
      { name: 'processName', label: t('recruitmentProcess:table.processName') },
      {
        name: 'status',
        label: t('common:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_STATUS.map((status, index) => ({
          value: index,
          label: t(status)
        }))
      }
    ],
    [t]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${RECRUITMENT_PROCESS_API.EXPORT}?${parseFilter(dataFilter || {})}`,
      t('recruitmentProcess:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notification.error({ description: t(err) })
      }
    )
  }, [dataFilter, t, dispatch, notification])

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          loading={state?.isLoadingButton}
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          permissionKey={PERMISSION_KEY.RECRUITMENT_PROCESS.EXPORT}
        />
      </>
    ),
    [t, onExport, state?.isLoadingButton]
  )

  return (
    <Table
      dataTable={dataTable}
      columns={columns}
      loading={isFetching}
      isAuditTrail
      dataFilter={dataFilter}
      setDataFilter={setDataFilter}
      searchHeaders={searchHeaders}
      extra={renderExtra}
    />
  )
}

export default RecruitmentProcessAdminManagement
