import React from 'react'
import { Card, Col, Form, Input, Row } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import DatePicker from '../form/DatePicker'
import Select from '../form/Select'
import { BASE_GENDER, DOCUMENT_TYPE, CUSTOMER_TYPE, ACCOUNT_TYPE } from '../../utils/constants'
import { USER_API } from '../../services/userService'
import { renderLabelWithLink } from '../../utils/index.jsx'
import { ROUTE_PATH } from '../../routes/routePath.jsx'

const { TextArea } = Input

const PersonalInfoSection = ({ isView, userTypes = [CUSTOMER_TYPE.PERSONAL], showLabelWithLink = false, username }) => {
  const { t } = useTranslation()
  const form = Form.useFormInstance()
  const usernameFromForm = Form.useWatch('username', form)
  const documentType = Form.useWatch('documentType', form)
  const linkUsername = usernameFromForm ?? username
  const isIdentityDocument = documentType === DOCUMENT_TYPE.IDENTITY

  const getIdentityNumberLabel = () => {
    if (documentType === undefined) return t('jobtikAccount:label.identityNumber')
    if (isIdentityDocument) return t('jobtikAccount:label.identityNumberCccd')
    return t('jobtikAccount:label.identityNumberPassport')
  }
  const getIdentityNumberPlaceholder = () => {
    if (documentType === undefined) return t('jobtikAccount:placeholder.identityNumber')
    if (isIdentityDocument) return t('jobtikAccount:placeholder.identityNumberCccd')
    return t('jobtikAccount:placeholder.identityNumberPassport')
  }
  const identityNumberLabel = getIdentityNumberLabel()
  const identityNumberPlaceholder = getIdentityNumberPlaceholder()

  const setUserFields = userData => {
    if (userData) {
      const accountTypeLabel = userData.type === ACCOUNT_TYPE.INTERNAL ? 'Internal' : 'External'
      form.setFieldsValue({
        fullName: userData.fullName,
        phoneNumber: userData.phoneNumber,
        email: userData.email,
        username: userData.username,
        accountType: accountTypeLabel,
        status: userData.status
      })
    } else {
      form.setFieldsValue({
        fullName: undefined,
        phoneNumber: undefined,
        email: undefined,
        username: undefined,
        accountType: undefined,
        status: undefined
      })
    }
  }

  return (
    <Card title={t('collaborator:form.section.personalInfo')}>
      <Form.Item name="fullName" hidden>
        <Input />
      </Form.Item>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={
              showLabelWithLink
                ? renderLabelWithLink(
                    t('jobtikAccount:label.fullName'),
                    ROUTE_PATH.JOBTIK_ACCOUNT_MANAGEMENT,
                    linkUsername ? { username: linkUsername } : undefined
                  )
                : t('jobtikAccount:label.fullName')
            }
            name="userId"
            rules={[{ required: true }]}
          >
            <Select
              disabled={isView}
              placeholder={t('jobtikAccount:placeholder.fullName')}
              url={USER_API.LIST}
              queryParams={{
                types: [ACCOUNT_TYPE.INTERNAL, ACCOUNT_TYPE.EXTERNAL],
                customerTypes: (Array.isArray(userTypes) ? userTypes : [userTypes]).join(','),
                isCollaborator: 0,
                status: 1
              }}
              filterName="fullName"
              mapFunction={item => ({ label: `${item.id} - ${item.fullName}`, value: item.id, rawData: item })}
              onChange={(value, option) => setUserFields(option?.rawData)}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.birthday')} name="birthday" rules={[{ required: true }]}>
            <DatePicker disabled={isView} placeholder={t('jobtikAccount:placeholder.birthday')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.gender')} name="gender" rules={[{ required: true }]}>
            <Select
              disabled={isView}
              placeholder={t('jobtikAccount:placeholder.gender')}
              options={BASE_GENDER.map((key, index) => ({ label: t(key), value: index }))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.phoneNumber')} name="phoneNumber">
            <Input disabled placeholder={t('jobtikAccount:placeholder.phoneNumber')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.email')} name="email">
            <Input disabled placeholder={t('jobtikAccount:placeholder.email')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.documentType')} name="documentType" rules={[{ required: true }]}>
            <Select
              disabled={isView}
              placeholder={t('jobtikAccount:placeholder.documentType')}
              options={Object.values(DOCUMENT_TYPE).map(key => ({
                label: t(`common:documentType.${key}`),
                value: key
              }))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={identityNumberLabel}
            name="identityNumber"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={identityNumberPlaceholder} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.identityIssuedDate')}
            name="identityIssuedDate"
            rules={[
              { required: true },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve()
                  const expiredDate = form.getFieldValue('identityExpiredDate')
                  if (!expiredDate) return Promise.resolve()

                  const issued = dayjs(value).startOf('day')
                  const expired = dayjs(expiredDate).startOf('day')

                  // Nếu Ngày cấp LỚN HƠN HOẶC BẰNG Ngày hết hạn
                  if (issued.isAfter(expired) || issued.isSame(expired)) {
                    return Promise.reject(new Error(t('validation:collaborator.identityIssuedDate.beforeExpiredDate')))
                  }
                  return Promise.resolve()
                }
              }
            ]}
            dependencies={['identityExpiredDate']}
          >
            <DatePicker disabled={isView} placeholder={t('jobtikAccount:placeholder.identityIssuedDate')} />
          </Form.Item>
        </Col>
        {isIdentityDocument && (
          <Col xs={24} sm={12} md={8}>
            <Form.Item
              label={t('collaborator:form.field.identityIssuedPlace')}
              name="identityIssuedPlace"
              rules={[{ max: 255 }]}
            >
              <Input disabled={isView} placeholder={t('collaborator:form.field.identityIssuedPlace')} />
            </Form.Item>
          </Col>
        )}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.identityExpiredDate')}
            name="identityExpiredDate"
            rules={[
              { required: true },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve()
                  const issuedDate = form.getFieldValue('identityIssuedDate')
                  if (!issuedDate) return Promise.resolve()

                  const issued = dayjs(issuedDate).startOf('day')
                  const expired = dayjs(value).startOf('day')

                  // Nếu Ngày hết hạn NHỎ HƠN HOẶC BẰNG Ngày cấp
                  if (expired.isBefore(issued) || expired.isSame(issued)) {
                    return Promise.reject(new Error(t('validation:collaborator.identityIssuedDate.beforeExpiredDate')))
                  }
                  return Promise.resolve()
                }
              }
            ]}
            dependencies={['identityIssuedDate']}
          >
            <DatePicker disabled={isView} placeholder={t('jobtikAccount:placeholder.identityExpiredDate')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.currentJob')} name="currentJob" rules={[{ max: 255 }]}>
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.currentJob')} />
          </Form.Item>
        </Col>
        {isView && (
          <>
            <Col xs={24} sm={12} md={8}>
              <Form.Item label={t('collaborator:form.section.permanentAddress')} name="legalAddressFull">
                <TextArea
                  disabled={isView}
                  autoSize={{ minRows: 3 }}
                  placeholder={t('collaborator:form.section.permanentAddress')}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item label={t('collaborator:form.section.temporaryAddress')} name="currentAddressFull">
                <TextArea
                  disabled={isView}
                  autoSize={{ minRows: 3 }}
                  placeholder={t('collaborator:form.section.temporaryAddress')}
                />
              </Form.Item>
            </Col>
          </>
        )}
      </Row>
    </Card>
  )
}

export default PersonalInfoSection
