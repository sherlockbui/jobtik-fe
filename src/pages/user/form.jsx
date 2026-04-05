import { Button, Card, Col, Form, Input, Row, App, Switch } from 'antd'
import { BASE_STATUS, HTTP_STATUS, PHONE_NUMBER_REGEX, DATETIME_FORMATS, USER_TYPE } from '../../utils/constants'
import React, { useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import Select from '../../components/form/Select'
import { ROLE_API } from '../../services/roleService'
import { DEPARTMENT_API } from '../../services/departmentService'
import userService from '../../services/userService'
import DatePicker from '../../components/form/DatePicker'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Icon from '../../components/Icon'
import { ROUTE_PATH } from '../../routes/routePath'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import { getViewMode, getDocumentTitleViewMode, VIEW_MODE, getPasswordRules } from '../../utils'
import dayjs from 'dayjs'
const UserForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()
  const viewMode = getViewMode(location.pathname)
  const isEdit = viewMode === VIEW_MODE.EDIT
  const isView = viewMode === VIEW_MODE.VIEW
  useEffect(() => {
    document.title = t(getDocumentTitleViewMode(location.pathname))
  }, [t, location.pathname])

  // Fetch detail nếu là edit
  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['user', id],
    queryFn: () => userService.getUserById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  // Set form values khi có data
  useEffect(() => {
    if (detailData?.data) {
      const { data } = detailData
      form.setFieldsValue({
        id: data.id,
        username: data.username,
        fullName: data.fullName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        birthday: data.birthday ? dayjs(data.birthday) : null,
        gender: data.gender,
        address: data.address,
        roleId: data.roleId,
        departmentId: data.departmentId,
        type: data.type ?? USER_TYPE.ADMIN,
        customerType: data.customerType ?? null,
        status: data.status,
        isSuper: data.isSuper,
        note: data.note
      })
    }
  }, [detailData, isEdit, form])

  const createMutation = useMutation({
    mutationFn: async formData => {
      return userService.createUser({
        ...formData,
        birthday: formData.birthday ? dayjs(formData.birthday).format(DATETIME_FORMATS.DATE_ONLY) : null
      })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['users'], refetchType: 'all' })
        notificationApi.success({ description: t('user:message.createSuccess') })
        navigate(ROUTE_PATH.USER_MANAGEMENT)
      } else {
        notificationApi.error({ description: t(res.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({
        description: t(error?.errors) || t('common:error.unknown')
      })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async formData => {
      return userService.updateUser(id, {
        ...formData,
        birthday: formData.birthday ? dayjs(formData.birthday).format(DATETIME_FORMATS.DATE_ONLY) : null
      })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['users'], refetchType: 'all' })
        notificationApi.success({ description: t('user:message.updateSuccess') })
        navigate(ROUTE_PATH.USER_MANAGEMENT)
      } else {
        notificationApi.error({ description: t(res.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onFinish = useCallback(
    formData => {
      if (isEdit) {
        updateMutation.mutate(formData)
      } else {
        createMutation.mutate(formData)
      }
    },
    [isEdit, updateMutation, createMutation]
  )

  const genderOptions = [
    { label: t('common:gender.male'), value: 0 },
    { label: t('common:gender.female'), value: 1 },
    { label: t('common:gender.other'), value: 2 }
  ]

  if ((isEdit || isView) && isLoadingDetail) {
    return <FormSkeleton />
  }

  return (
    <>
      <Form
        form={form}
        autoComplete="off"
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          status: 1,
          isSuper: 0,
          type: USER_TYPE.ADMIN
        }}
      >
        <Form.Item name="id" hidden>
          <Input />
        </Form.Item>
        {/* Card 1: Thông tin cá nhân */}
        <Card
          className="card-no-border"
          actions={
            !isView && [
              <Button
                key="save"
                type="primary"
                icon={<Icon name="Save" />}
                onClick={() => form.submit()}
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {t('common:action.save')}
              </Button>
            ]
          }
        >
          <Card title={t('user:form.basicInfo')}>
            <Row gutter={[40, 8]}>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('user:form.field.username')}
                  name="username"
                  rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
                >
                  <Input placeholder={t('user:form.field.username')} disabled={isView || isEdit} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('user:form.field.fullName')}
                  name="fullName"
                  rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
                >
                  <Input placeholder={t('user:form.field.fullName')} disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('user:form.field.phoneNumber')}
                  name="phoneNumber"
                  rules={[
                    { required: true },
                    { max: 255 },
                    { whitespace: true },
                    { pattern: PHONE_NUMBER_REGEX, message: t('user:rule.phonePattern') }
                  ]}
                >
                  <Input placeholder={t('user:form.field.phoneNumber')} disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('user:form.field.email')}
                  name="email"
                  rules={[{ required: true }, { type: 'email' }, { max: 255 }, { whitespace: true }]}
                >
                  <Input placeholder={t('user:form.field.email')} disabled={isView || isEdit} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.birthday')} name="birthday">
                  <DatePicker
                    placeholder={t('user:form.field.birthday')}
                    disabled={isView}
                    disabledDate={current => current && current.isAfter(dayjs().endOf('day'))}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.gender')} name="gender">
                  <Select placeholder={t('user:form.field.gender')} disabled={isView} options={genderOptions} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.department')} name="departmentId">
                  <Select
                    placeholder={t('user:form.field.department')}
                    url={DEPARTMENT_API.LIST}
                    filterName="name"
                    mapFunction={department => ({
                      label: department.name,
                      value: department.id
                    })}
                    disabled={isView}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.address')} name="address">
                  <Input placeholder={t('user:form.field.address')} disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.note')} name="note">
                  <Input placeholder={t('user:form.field.note')} disabled={isView} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Card 2: Thông tin phân quyền */}
          <Card title={t('user:form.roleInfo')}>
            <Row gutter={[40, 8]}>
              <Col md={8} sm={12} xs={24}>
                <Form.Item name="isSuper" valuePropName="checked" label={t('user:form.field.isSuper')}>
                  <Switch disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.role')} name="roleId" rules={[{ required: true }]}>
                  <Select
                    placeholder={t('user:form.field.role')}
                    disabled={isView}
                    url={ROLE_API.LIST}
                    mapFunction={({ name, id }) => ({ label: name, value: id })}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('user:form.field.status')} name="status" rules={[{ required: true }]}>
                  <Select
                    placeholder={t('user:form.field.status')}
                    disabled
                    options={BASE_STATUS.map((ele, index) => {
                      return {
                        label: t(ele),
                        value: index
                      }
                    })}
                  />
                </Form.Item>
              </Col>
              {!isEdit && !isView && (
                <Col md={8} sm={12} xs={24}>
                  <Form.Item
                    label={t('user:form.field.password')}
                    name="password"
                    autoComplete="off"
                    rules={getPasswordRules(t)}
                  >
                    <Input.Password placeholder={t('user:form.field.password')} disabled={isView} autoComplete="off" />
                  </Form.Item>
                </Col>
              )}
              {!isEdit && !isView && (
                <Col md={8} sm={12} xs={24}>
                  <Form.Item
                    label={t('user:form.field.confirmPassword')}
                    name="confirmPassword"
                    autoComplete="off"
                    dependencies={['password']}
                    rules={[
                      { required: true },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve()
                          }
                          return Promise.reject(new Error(t('common:rule.confirmPassword.match')))
                        }
                      })
                    ]}
                  >
                    <Input.Password
                      placeholder={t('user:form.field.confirmPassword')}
                      disabled={isView}
                      autoComplete="off"
                    />
                  </Form.Item>
                </Col>
              )}
            </Row>
          </Card>
        </Card>
      </Form>
    </>
  )
}

export default UserForm
