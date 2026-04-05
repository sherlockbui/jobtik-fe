import { Button, Card, Col, Form, Input, App, Row, Select } from 'antd'
import Icon from '../../components/Icon'
import { PHONE_NUMBER_REGEX, DATETIME_FORMATS } from '../../utils/constants'
import { formatDate } from '../../utils'
import { useContextGlobal } from '../../hooks/useContext'
import React, { useEffect } from 'react'
import profileService from '../../services/profileService'
import { useTranslation } from 'react-i18next'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { useSelector } from 'react-redux'
import DatePicker from '../../components/form/DatePicker'
import dayjs from 'dayjs'
import SelectCustom from '../../components/form/Select'
import { DEPARTMENT_API } from '../../services/departmentService'

const Profile = () => {
  const { state, dispatch } = useContextGlobal()
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const auth = useSelector(selector => selector.auth)
  const user = auth?.user

  useEffect(() => {
    document.title = t('profile:title')
  }, [t])

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        username: user.username,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        address: user.address,
        birthday: user.birthday ? dayjs(user.birthday) : null,
        gender: user.gender,
        note: user.note,
        departmentId: user.departmentId
      })
    }
  }, [user, form])

  const onFinish = data => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })

    const payload = {
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      address: data.address,
      birthday: data.birthday ? formatDate(data.birthday, DATETIME_FORMATS.DATE_ONLY) : null,
      gender: data.gender,
      departmentId: data.departmentId,
      note: data.note
    }

    profileService
      .updateProfile(payload)
      .then(() => {
        notificationApi.success({ description: t('profile:message.updateSuccess') })
      })
      .catch(response => {
        notificationApi.error({ description: t(response?.errors) || t('common:error.unknown') })
      })
      .finally(() => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      })
  }
  return (
    <Form form={form} name="form_profile" labelCol={{ span: 12 }} layout="vertical" onFinish={onFinish}>
      <Card
        className="card-no-border"
        actions={[
          <Button key="save" type="primary" icon={<Icon name="Save" />} htmlType="submit">
            {t('common:action.save')}
          </Button>
        ]}
      >
        <Card title={t('profile:personalInfo')} loading={state.isLoadElement}>
          <Row gutter={[40, 8]}>
            <Form.Item name="userId" label={t('common:field.id')} hidden>
              <Input name="userId" placeholder={t('common:field.id')} />
            </Form.Item>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="username" label={t('profile:field.username')} rules={[{ required: true }]}>
                <Input name="username" placeholder={t('profile:field.username')} disabled />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="email" label={t('profile:field.email')}>
                <Input name="email" placeholder={t('profile:field.email')} disabled />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="fullName" label={t('profile:field.fullName')} rules={[{ required: true }]}>
                <Input name="fullName" placeholder={t('profile:field.fullName')} />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="departmentId" label={t('profile:field.department')}>
                <SelectCustom
                  placeholder={t('profile:field.department')}
                  url={DEPARTMENT_API.LIST}
                  mapFunction={({ name, id }) => ({ label: name, value: id })}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="birthday" label={t('profile:field.birthday')}>
                <DatePicker placeholder={t('profile:field.birthday')} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="gender" label={t('profile:field.gender')}>
                <Select
                  placeholder={t('profile:field.gender')}
                  allowClear
                  options={[
                    { label: t('common:gender.male'), value: 0 },
                    { label: t('common:gender.female'), value: 1 },
                    { label: t('common:gender.other'), value: 2 }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                label={t('profile:field.phoneNumber')}
                name="phoneNumber"
                rules={[
                  {
                    pattern: PHONE_NUMBER_REGEX,
                    message: t('profile:form.phoneNumberInvalid')
                  }
                ]}
              >
                <Input placeholder={t('profile:field.phoneNumber')} name="phoneNumber" />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="address" label={t('profile:field.address')}>
                <Input placeholder={t('profile:field.address')} name="address" />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="note" label={t('profile:field.note')}>
                <Input placeholder={t('profile:field.note')} name="note" />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </Card>
    </Form>
  )
}

export default Profile
