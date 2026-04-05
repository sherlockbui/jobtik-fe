import Table from '../../components/table/Table'
import EditModal from './editModal'
import { Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ACTION_TYPE,
  HTTP_STATUS,
  BASE_YES_NO,
  BASE_GENDER,
  SEARCH_TYPE,
  CANDIDATE_TYPE,
  CANDIDATE_ACCOUNT_STATUS
} from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import candidateService, { CANDIDATE_MANAGEMENT_API } from '../../services/candidateService'
import { convertStringToDateTime } from '../../utils/timezone'
import { parseFilter, downloadMedia, formatNumber, parseRangeInput } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { useLocation } from 'react-router-dom'
import StatusTag from '../../components/tags/StatusTag'
import CheckTag from '../../components/tags/CheckTag'
const CandidateAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formEdit] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('candidate:management.title')
  }, [t])
  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['candidates-management', dataFilter],
    queryFn: () => candidateService.getCandidates(dataFilter)
  })

  const createMutation = useMutation({
    mutationFn: async form => {
      return candidateService.createCandidate(form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['candidates'] })
        notificationApi.success({ description: t('candidate:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    },
    onSettled: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => {
      return candidateService.updateCandidate(id, form)
    },
    onMutate: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['candidates'] })
        notificationApi.success({ description: t('candidate:message.updateSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    },
    onSettled: () => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return candidateService.deleteCandidate(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['candidates'] })
        notificationApi.success({ description: t('candidate:message.deleteSuccess') })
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
        ...(record || {}),
        dob: convertStringToDateTime(record?.dob)
      })
      setOpenEdit(true)
    },
    [formEdit]
  )

  const onCancelModal = useCallback(() => {
    setOpenEdit(false)
    formEdit.resetFields()
  }, [formEdit])

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${CANDIDATE_MANAGEMENT_API.EXPORT}?${parseFilter(dataFilter || {})}`,
      t('candidate:export.fileName'),
      () => dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    )
  }, [dataFilter, t, dispatch])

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
              permissionKey={PERMISSION_KEY.CANDIDATE_MANAGEMENT.UPDATE}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('candidate:confirm.delete.title')}
              description={t('candidate:confirm.delete.description')}
              permissionKey={PERMISSION_KEY.CANDIDATE_MANAGEMENT.DELETE}
            />
          </Space>
        )
      },
      { title: t('candidate:table.code'), dataIndex: 'code' },
      {
        title: t('candidate:table.candidateType'),
        key: 'candidateType',
        render: (_, record) =>
          record.referencedUserId ? t('candidate:table.candidateTypeReferred') : t('candidate:table.candidateTypeSelf')
      },
      {
        title: t('candidate:table.candidateUserId'),
        dataIndex: 'candidateUserId'
      },
      {
        title: t('candidate:table.accountStatus'),
        key: 'accountStatus',
        render: (_, record) => record.candidateUser && <StatusTag status={record.candidateUser.status} />
      },
      { title: t('candidate:table.fullName'), dataIndex: 'fullName' },
      {
        title: t('candidate:table.age'),
        dataIndex: 'age',
        render: val => formatNumber(val)
      },
      {
        title: t('candidate:table.gender'),
        dataIndex: 'gender',
        render: (_, record) => (record.gender ? t(BASE_GENDER[record.gender]) : '')
      },
      {
        title: t('candidate:table.experienceYears'),
        dataIndex: 'experienceYears',
        render: val => formatNumber(val)
      },
      { title: t('candidate:table.identityNumber'), dataIndex: 'identityNumber' },
      { title: t('candidate:table.phoneNumber'), dataIndex: 'phoneNumber' },
      { title: t('candidate:table.email'), dataIndex: 'email' },
      {
        title: t('candidate:table.legalCommuneMerge'),
        dataIndex: 'legalCommuneMerge',
        render: val => (val ? t(`common:communeMergeType.${val}`) : '')
      },
      {
        title: t('candidate:table.legalAddress'),
        dataIndex: 'legalAddressFull',
        width: 200,
        ellipsis: true
      },
      {
        title: t('candidate:table.temporaryCommuneMerge'),
        dataIndex: 'temporaryCommuneMerge',
        render: val => (val ? t(`common:communeMergeType.${val}`) : '')
      },
      { title: t('candidate:table.temporaryAddress'), dataIndex: 'temporaryAddressFull', width: 200, ellipsis: true },
      {
        title: t('candidate:table.hasCv'),
        dataIndex: 'hasCv',
        render: val => <CheckTag value={val} />
      },
      {
        title: t('candidate:table.hasFullBodyPhoto'),
        dataIndex: 'hasFullBodyPhoto',
        render: val => <CheckTag value={val} />
      },
      {
        title: t('candidate:table.hasPortraitPhoto'),
        dataIndex: 'hasPortraitPhoto',
        render: val => <CheckTag value={val} />
      },
      {
        title: t('candidate:table.heightCm'),
        dataIndex: 'heightCm',
        render: val => formatNumber(val)
      },
      {
        title: t('candidate:table.weightKg'),
        dataIndex: 'weightKg',
        render: val => formatNumber(val)
      },
      {
        title: t('candidate:table.referencedUserId'),
        width: 150,
        dataIndex: ['referencedUser', 'id']
      },
      {
        title: t('candidate:table.referencedUserFullName'),
        width: 180,
        dataIndex: ['referencedUser', 'fullName'],
        render: (_, record) => record.referencedUser?.fullName
      },
      {
        title: t('candidate:table.referencedUserPhoneNumber'),
        width: 150,
        dataIndex: ['referencedUser', 'phoneNumber']
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending]
  )

  const onFinishSearch = useCallback(
    form => {
      const { ageRange, experienceYearsRange: experienceYearsRangeVal, ...restForm } = form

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

  const searchHeaders = useMemo(
    () => [
      {
        name: 'candidateType',
        label: t('candidate:search.candidateType'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(CANDIDATE_TYPE).map(key => ({
          value: key,
          label: t(`common:candidateType.${key.toUpperCase()}`)
        }))
      },
      { name: 'candidateUserId', label: t('candidate:search.candidateUserId'), type: SEARCH_TYPE.INPUT_NUMBER },
      { name: 'fullName', label: t('candidate:search.fullName'), type: SEARCH_TYPE.INPUT },
      {
        name: 'accountStatus',
        label: t('candidate:search.accountStatus'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(CANDIDATE_ACCOUNT_STATUS).map(key => ({
          value: key,
          label: t(`common:candidateAccountStatus.${key.toUpperCase()}`)
        }))
      },
      { name: 'phoneNumber', label: t('candidate:search.phoneNumber'), type: SEARCH_TYPE.INPUT },
      { name: 'identityNumber', label: t('candidate:search.identityNumber'), type: SEARCH_TYPE.INPUT },
      {
        name: 'ageRange',
        label: t('candidate:search.ageRange'),
        type: SEARCH_TYPE.INPUT_RANGE,
        placeholder: t('candidate:search.ageRangePlaceholder')
      },
      {
        name: 'gender',
        label: t('candidate:search.gender'),
        type: SEARCH_TYPE.SELECT,
        options: Object.values(BASE_GENDER).map((gender, index) => ({ value: index, label: t(gender) }))
      },
      {
        name: 'experienceYearsRange',
        label: t('candidate:search.experienceYearsRange'),
        type: SEARCH_TYPE.INPUT_RANGE,
        placeholder: t('candidate:search.experienceYearsRangePlaceholder')
      },
      { name: 'referencedUserId', label: t('candidate:search.referencedUserId'), type: SEARCH_TYPE.INPUT },
      {
        name: 'referencedUserFullName',
        label: t('candidate:search.referencedUserFullName'),
        type: SEARCH_TYPE.INPUT
      },
      {
        name: 'referencedUserPhoneNumber',
        label: t('candidate:search.referencedUserPhoneNumber'),
        type: SEARCH_TYPE.INPUT
      },
      { name: 'createdAtFrom', label: t('candidate:search.createdAtFrom'), type: SEARCH_TYPE.DATE },
      { name: 'createdAtTo', label: t('candidate:search.createdAtTo'), type: SEARCH_TYPE.DATE },
      { name: 'updatedAtFrom', label: t('candidate:search.updatedAtFrom'), type: SEARCH_TYPE.DATE },
      { name: 'updatedAtTo', label: t('candidate:search.updatedAtTo'), type: SEARCH_TYPE.DATE }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <Space>
        <ButtonActionTable
          variant="solid"
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={onExport}
          permissionKey={PERMISSION_KEY.CANDIDATE_MANAGEMENT.EXPORT}
        />
      </Space>
    ),
    [t, onExport]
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
        onFinish={onFinishSearch}
        extra={renderExtra}
        isAuditTrail
      />
      <EditModal
        onFinish={onFinishEdit}
        isOpen={openEdit}
        onCancel={onCancelModal}
        form={formEdit}
        loading={createMutation.isPending || updateMutation.isPending}
      />
    </>
  )
}

export default CandidateAdminManagement
