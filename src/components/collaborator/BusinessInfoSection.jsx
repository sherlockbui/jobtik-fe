import React from 'react'
import { Card, Col, Form, Input, Row } from 'antd'
import { useTranslation } from 'react-i18next'
import DatePicker from '../form/DatePicker'
import Select from '../form/Select'
import { USER_API } from '../../services/userService'
import { ACCOUNT_TYPE, CUSTOMER_TYPE } from '../../utils/constants'
import { renderLabelWithLink } from '../../utils/index.jsx'
import { ROUTE_PATH } from '../../routes/routePath.jsx'
/**
 * Card "Thông tin doanh nghiệp" – layout theo ảnh, dùng chung cho view/edit.
 * Parent bọc trong <Form form={form}> và set giá trị form (fullName, licenseNumber, ...).
 * @param {Object} props
 * @param {boolean} [props.isView] - true = disable toàn bộ field (hiển thị như ảnh)
 */
const { TextArea } = Input

const BusinessInfoSection = ({ isView, userTypes = [CUSTOMER_TYPE.BUSINESS], showLabelWithLink = false, username }) => {
  const { t } = useTranslation()
  const form = Form.useFormInstance()
  const usernameFromForm = Form.useWatch('username', form)
  const linkUsername = usernameFromForm ?? username

  return (
    <Card title={t('collaborator:form.section.businessInfo')}>
      <Form.Item name="fullName" hidden>
        <Input />
      </Form.Item>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={
              showLabelWithLink
                ? renderLabelWithLink(
                    t('jobtikAccount:label.businessName'),
                    ROUTE_PATH.JOBTIK_ACCOUNT_MANAGEMENT,
                    linkUsername ? { username: linkUsername } : undefined
                  )
                : t('jobtikAccount:label.businessName')
            }
            name="userId"
            rules={[{ required: true }]}
          >
            <Select
              disabled={isView}
              placeholder={t('jobtikAccount:placeholder.businessName')}
              url={USER_API.LIST}
              queryParams={{
                types: [ACCOUNT_TYPE.INTERNAL, ACCOUNT_TYPE.EXTERNAL],
                customerTypes: (Array.isArray(userTypes) ? userTypes : [userTypes]).join(','),
                isCollaborator: 0,
                status: 1
              }}
              filterName="fullName"
              mapFunction={item => ({ label: `${item.id} - ${item.fullName}`, value: item.id, rawData: item })}
              onChange={(value, option) => {
                const userData = option?.rawData
                if (userData) {
                  const accountTypeLabel = userData.type === ACCOUNT_TYPE.INTERNAL ? 'Internal' : 'External'
                  form.setFieldsValue({
                    fullName: userData.fullName,
                    licenseNumber: userData.licenseNumber,
                    phoneNumber: userData.phoneNumber,
                    email: userData.email,
                    username: userData.username,
                    accountType: accountTypeLabel,
                    status: userData.status
                  })
                } else {
                  form.setFieldsValue({
                    fullName: undefined,
                    licenseNumber: undefined,
                    phoneNumber: undefined,
                    email: undefined,
                    username: undefined,
                    accountType: undefined,
                    status: undefined
                  })
                }
              }}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.licenseNumber')} name="licenseNumber">
            <Input disabled placeholder={t('jobtikAccount:placeholder.licenseNumber')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.businessSector')}
            name="businessSector"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.businessSector')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.establishedDate')}
            name="establishedDate"
            rules={[{ required: true }]}
          >
            <DatePicker disabled={isView} placeholder={t('jobtikAccount:placeholder.establishedDate')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.licenseIssuePlace')}
            name="licenseIssuePlace"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.licenseIssuePlace')} />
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
        {isView && (
          <>
            <Col xs={24} sm={12} md={8}>
              <Form.Item label={t('jobtikAccount:label.addressHeadOffice')} name="legalAddressFull">
                <TextArea
                  autoSize={{ minRows: 3 }}
                  disabled
                  placeholder={t('jobtikAccount:placeholder.addressHeadOffice')}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item label={t('jobtikAccount:label.addressContact')} name="currentAddressFull">
                <TextArea
                  autoSize={{ minRows: 3 }}
                  disabled
                  placeholder={t('jobtikAccount:placeholder.addressContact')}
                />
              </Form.Item>
            </Col>
          </>
        )}
      </Row>
    </Card>
  )
}

export default BusinessInfoSection
