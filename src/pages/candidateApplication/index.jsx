import Table from '../../components/table/Table'
import { App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ACTION_TYPE,
  SEARCH_TYPE,
  BASE_GENDER,
  JOB_TYPE,
  RECRUITMENT_POSTING_STATUS,
  RECRUITMENT_PROCESS_STATUS
} from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import candidateApplicationService, { CANDIDATE_APPLICATION_API } from '../../services/candidateApplicationService'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { downloadMedia, parseFilter, parseRangeInput } from '../../utils'
import CheckTag from '../../components/tags/CheckTag'
import { ACTION_LOADING_BUTTON } from '../../contexts'

const CandidateApplicationAdminManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const { state, dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('candidateApplication:management.title')
  }, [t])

  const { data: dataTable, isFetching } = useQuery({
    queryKey: ['candidateApplications', dataFilter],
    queryFn: () => candidateApplicationService.getCandidateApplications(dataFilter)
  })

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    const exportUrl = `${CANDIDATE_APPLICATION_API.EXPORT}?${parseFilter(dataFilter || {})}`
    downloadMedia(
      exportUrl,
      t('candidateApplication:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      error => {
        notificationApi.error({ description: t(error) || t('common:error.unknown') })
      }
    )
  }, [dataFilter, t, notificationApi, dispatch])

  const onAction = useCallback(
    (action, record) => {
      if (action === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.CANDIDATE_APPLICATION_VIEW.replace(':id', record.id))
      } else if (action === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.CANDIDATE_APPLICATION_EDIT.replace(':id', record.id))
      }
    },
    [navigate]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:action.label'),
        key: 'action',
        align: 'center',
        render: (_, record) => (
          <Space>
            <ButtonActionTable
              icon={<Icon name="Eye" />}
              onClick={() => onAction(ACTION_TYPE.VIEW, record)}
              title={t('common:action.view')}
            />
            {!record.isSyncPrm && (
              <ButtonActionTable
                icon={<Icon name="Edit" />}
                onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
                title={t('common:action.edit')}
                permissionKey={PERMISSION_KEY.CANDIDATE_APPLICATION.UPDATE}
              />
            )}
          </Space>
        )
      },
      {
        title: t('candidateApplication:table.code'),
        dataIndex: 'code',
        width: 120,
        fixed: 'left'
      },
      {
        title: t('candidateApplication:table.jobCode'),
        dataIndex: 'jobCode'
      },
      {
        title: t('candidateApplication:table.workType'),
        dataIndex: 'recruitmentPostingWorkType',
        width: 170,
        render: (_, record) =>
          record.recruitmentPostingWorkType ? t(`recruitmentPosting:options.${record.recruitmentPostingWorkType}`) : ''
      },
      {
        title: t('candidateApplication:table.recruitmentPostingTitle'),
        dataIndex: 'recruitmentPostingTitle',
        width: 300,
        render: (_, record) => {
          if (!record.recruitmentPostingTitle) return ''
          return (
            <Link
              to={ROUTE_PATH.RECRUITMENT_POSTING_MANAGEMENT}
              state={{
                dataFilter: {
                  title: record.recruitmentPostingTitle
                }
              }}
            >
              {record.recruitmentPostingTitle}
            </Link>
          )
        }
      },
      {
        title: t('candidateApplication:table.recruitmentStatus'),
        dataIndex: 'recruitmentStatus',
        width: 150,
        render: (_, record) => {
          if (!record.recruitmentStatus) return ''
          return t(`common:recruitmentPostingStatus.${record.recruitmentStatus}`)
        }
      },
      {
        title: t('candidateApplication:table.recruitmentProcessName'),
        dataIndex: 'recruitmentProcessName'
      },
      {
        title: t('candidateApplication:table.recruitmentProcessStatusName'),
        dataIndex: 'recruitmentProcessStatusName'
      },
      {
        title: t('candidateApplication:table.stage'),
        dataIndex: 'stage',
        width: 120,
        render: (_, record) => record.stage && t(`recruitmentProcess:stage.${record.stage}`)
      },
      {
        title: t('candidateApplication:table.isSyncPrm'),
        dataIndex: 'isSyncPrm',
        width: 120,
        align: 'center',
        render: value => <CheckTag value={value} />
      },
      {
        title: t('candidateApplication:table.candidateName'),
        dataIndex: 'candidateName',
        width: 200
      },
      {
        title: t('candidateApplication:table.age'),
        dataIndex: 'age',
        width: 80,
        align: 'center'
      },
      {
        title: t('candidateApplication:table.gender'),
        dataIndex: 'gender',
        width: 100,
        align: 'center',
        render: value => {
          return value != null ? t(BASE_GENDER[value]) : ''
        }
      },
      {
        title: t('candidateApplication:table.experienceYears'),
        dataIndex: 'experienceYears',
        width: 120,
        align: 'center'
      },
      {
        title: t('candidateApplication:table.phoneNumber'),
        dataIndex: 'phoneNumber',
        width: 130
      },
      {
        title: t('candidateApplication:table.identityOrPassport'),
        dataIndex: 'identityOrPassport',
        width: 150
      },
      {
        title: t('candidateApplication:table.hasCv'),
        dataIndex: 'hasCv',
        width: 100,
        align: 'center',
        render: value => <CheckTag value={value} />
      },
      {
        title: t('candidateApplication:table.hasFullBodyPhoto'),
        dataIndex: 'hasFullBodyPhoto',
        width: 120,
        align: 'center',
        render: value => <CheckTag value={value} />
      },
      {
        title: t('candidateApplication:table.hasPortraitPhoto'),
        dataIndex: 'hasPortraitPhoto',
        width: 130,
        align: 'center',
        render: value => <CheckTag value={value} />
      },
      {
        title: t('candidateApplication:table.candidateCode'),
        dataIndex: 'candidateCode',
        width: 120,
        render: (_, record) => {
          if (!record.candidateCode) return ''
          return (
            <Link to={ROUTE_PATH.CANDIDATE_MANAGEMENT} state={{ dataFilter: { code: record.candidateCode } }}>
              {record.candidateCode}
            </Link>
          )
        }
      },
      {
        title: t('candidateApplication:table.candidateUser'),
        dataIndex: 'candidateUserUsername',
        width: 150,
        render: (_, record) => {
          if (!record.candidateUserUsername) return ''
          return (
            <Link
              to={ROUTE_PATH.JOBTIK_ACCOUNT_MANAGEMENT}
              state={{ dataFilter: { username: record.candidateUserUsername } }}
            >
              {record.candidateUserId}
            </Link>
          )
        }
      },
      {
        title: t('candidateApplication:table.referencedUser'),
        dataIndex: 'refUserUsername',
        width: 150,
        render: (_, record) => {
          if (!record.refUserUsername) return ''
          return (
            <Link
              to={ROUTE_PATH.JOBTIK_ACCOUNT_MANAGEMENT}
              state={{ dataFilter: { username: record.refUserUsername } }}
            >
              {record.refUserId}
            </Link>
          )
        }
      },
      {
        title: t('candidateApplication:table.recruitmentPostingCreatedBy'),
        dataIndex: 'recruitmentPostingCreatedBy',
        width: 180,
        render: (_, record) => record.recruitmentPostingCreatedBy ?? ''
      }
    ],
    [t, onAction]
  )

  const searchHeaders = useMemo(
    () => [
      { name: 'code', label: t('candidateApplication:search.code'), type: SEARCH_TYPE.INPUT },
      {
        name: 'workType',
        label: t('candidateApplication:search.workType'),
        type: SEARCH_TYPE.SELECT,
        options: Object.values(JOB_TYPE).map(key => ({
          label: t(`recruitmentPosting:options.${key}`),
          value: key
        }))
      },
      { name: 'recruitmentPostingTitle', label: t('candidateApplication:search.keyword'), type: SEARCH_TYPE.INPUT },
      {
        name: 'recruitmentStatus',
        label: t('candidateApplication:search.recruitmentStatus'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(RECRUITMENT_POSTING_STATUS).map(key => ({
          label: t(`common:recruitmentPostingStatus.${key}`),
          value: key
        }))
      },
      {
        name: 'recruitmentProcessIds',
        label: t('candidateApplication:search.recruitmentProcessId'),
        type: SEARCH_TYPE.SELECT_MULTIPLE,
        url: '/recruitment-processes',
        filterName: 'processName',
        mapFunction: process => ({ label: process.processName, value: process.id })
      },
      {
        name: 'processStatusCodes',
        label: t('candidateApplication:search.recruitmentProcessStatusId'),
        type: SEARCH_TYPE.SELECT_MULTIPLE,
        options: Object.keys(RECRUITMENT_PROCESS_STATUS).map(key => ({
          label: t(`recruitmentProcess:status.${key}`),
          value: key
        }))
      },
      { name: 'candidateName', label: t('candidateApplication:search.candidateName'), type: SEARCH_TYPE.INPUT },
      {
        name: 'experienceYearsRange',
        label: t('candidate:search.experienceYearsRange'),
        type: SEARCH_TYPE.INPUT_RANGE,
        placeholder: t('candidate:search.experienceYearsRangePlaceholder')
      },
      {
        name: 'ageRange',
        label: t('candidate:search.ageRange'),
        type: SEARCH_TYPE.INPUT_RANGE,
        placeholder: t('candidate:search.ageRangePlaceholder')
      },
      {
        name: 'gender',
        label: t('candidateApplication:search.gender'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_GENDER.map((gender, index) => ({ label: t(gender), value: index }))
      },
      {
        name: 'candidatePhoneNumber',
        label: t('candidateApplication:search.candidatePhoneNumber'),
        type: SEARCH_TYPE.INPUT
      },
      {
        name: 'collaboratorPhoneNumber',
        label: t('candidateApplication:search.collaboratorPhoneNumber'),
        type: SEARCH_TYPE.INPUT
      },
      { name: 'createdAtFrom', label: t('candidateApplication:search.createdAtFrom'), type: SEARCH_TYPE.DATE },
      { name: 'createdAtTo', label: t('candidateApplication:search.createdAtTo'), type: SEARCH_TYPE.DATE },
      { name: 'updatedAtFrom', label: t('candidateApplication:search.updatedAtFrom'), type: SEARCH_TYPE.DATE },
      { name: 'updatedAtTo', label: t('candidateApplication:search.updatedAtTo'), type: SEARCH_TYPE.DATE }
    ],
    [t]
  )

  const onFinishSearch = useCallback(
    form => {
      const {
        ageRange,
        experienceYearsRange: experienceYearsRangeVal,
        recruitmentProcessIds,
        processStatusCodes,
        ...restForm
      } = form

      let ageFrom = null
      let ageTo = null
      if (ageRange != null && String(ageRange).trim() !== '') {
        const parsed = parseRangeInput(ageRange)
        if (parsed === null) {
          notificationApi.warning({ description: t('candidate:search.validationAgeRangeFormat') })
          return
        }
        ageFrom = parsed.from
        ageTo = parsed.to
        if (ageTo < ageFrom) {
          notificationApi.warning({ description: t('candidate:search.validationAgeRange') })
          return
        }
      }

      let expFrom = null
      let expTo = null
      if (experienceYearsRangeVal != null && String(experienceYearsRangeVal).trim() !== '') {
        const parsed = parseRangeInput(experienceYearsRangeVal)
        if (parsed === null) {
          notificationApi.warning({ description: t('candidate:search.validationExperienceRangeFormat') })
          return
        }
        expFrom = parsed.from
        expTo = parsed.to
        if (expTo < expFrom) {
          notificationApi.warning({ description: t('candidate:search.validationExperienceRange') })
          return
        }
      }

      const payload = {
        ...restForm,
        ...(Array.isArray(recruitmentProcessIds) && recruitmentProcessIds.length
          ? { recruitmentProcessIds: recruitmentProcessIds.join(',') }
          : {}),
        ...(Array.isArray(processStatusCodes) && processStatusCodes.length
          ? { processStatusCodes: processStatusCodes.join(',') }
          : {}),
        ...(ageFrom != null && ageTo != null ? { ageFrom, ageTo } : {}),
        ...(expFrom != null && expTo != null ? { experienceYearsFrom: expFrom, experienceYearsTo: expTo } : {})
      }
      const createdFrom = payload.createdAtFrom
      const createdTo = payload.createdAtTo
      if (createdFrom && createdTo && createdTo < createdFrom) {
        notificationApi.warning({ description: t('candidate:search.validationDateRange') })
        return
      }
      const updatedFrom = payload.updatedAtFrom
      const updatedTo = payload.updatedAtTo
      if (updatedFrom && updatedTo && updatedTo < updatedFrom) {
        notificationApi.warning({ description: t('candidate:search.validationDateRange') })
        return
      }
      setDataFilter({ ...payload, perPage: 20, page: 1 })
    },
    [notificationApi, t]
  )

  const renderExtra = useMemo(
    () => (
      <ButtonActionTable
        title={t('common:action.export')}
        text={t('common:action.export')}
        icon={<Icon name="Download" />}
        onClick={onExport}
        variant="solid"
        loading={state?.isLoadingButton}
        permissionKey={PERMISSION_KEY.CANDIDATE_APPLICATION.EXPORT}
      />
    ),
    [t, onExport, state?.isLoadingButton]
  )

  return (
    <Table
      dataTable={dataTable}
      isAuditTrail
      columns={columns}
      loading={isFetching}
      dataFilter={dataFilter}
      setDataFilter={setDataFilter}
      searchHeaders={searchHeaders}
      onFinish={onFinishSearch}
      extra={renderExtra}
    />
  )
}

export default CandidateApplicationAdminManagement
