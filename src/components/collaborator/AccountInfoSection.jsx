import React from 'react'
import { Card, Col, Form, Input, Row, Checkbox } from 'antd'
import { useTranslation } from 'react-i18next'
import Select from '../form/Select'
import { BASE_STATUS, DOCUMENT_TYPE } from '../../utils/constants'
import ImageUpload from '../form/ImageUpload'
import { normFile } from '../../utils'
const AccountInfoSection = props => {
  const { t } = useTranslation()
  const { isView, isBusiness, documentType: documentTypeFromData, isRegistrationCollaborator = false } = props
  const form = Form.useFormInstance()
  const documentTypeFromForm = Form.useWatch('documentType', form)
  const documentType = documentTypeFromForm ?? documentTypeFromData
  const isIdentityDocument = documentType === DOCUMENT_TYPE.IDENTITY
  return (
    <Card title={t('jobtikAccount:form.accountInfo')}>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.username')} name="username">
            <Input disabled placeholder={t('jobtikAccount:placeholder.username')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.accountType')} name="accountType">
            <Input disabled placeholder={t('jobtikAccount:placeholder.accountType')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.status')} name="status">
            <Select
              disabled
              placeholder={t('jobtikAccount:placeholder.status')}
              options={BASE_STATUS.map((ele, index) => ({ label: t(ele), value: index }))}
            />
          </Form.Item>
        </Col>
        {isRegistrationCollaborator ? (
          <>
            {isView && (
              <Col xs={24} sm={12} md={8}>
                {isView && (
                  <Form.Item label={t('registrationCollaborator:form.regisStatus')} name="regisStatus">
                    <Input disabled />
                  </Form.Item>
                )}
              </Col>
            )}
          </>
        ) : (
          <Col xs={24} sm={12} md={6}>
            <Form.Item layout="horizontal" name="isVerified" valuePropName="checked" id="isVerified">
              <Checkbox disabled htmlFor="isVerified">
                {t('jobtikAccount:label.isVerified')}
              </Checkbox>
            </Form.Item>
          </Col>
        )}
        {isBusiness ? (
          <Col xs={24} sm={24} md={16}>
            <Form.Item
              label={t('jobtikAccount:label.registrationBusinessImages')}
              name="registrationBusinessImages"
              rules={[{ required: true }]}
              valuePropName="fileList"
              getValueFromEvent={normFile}
            >
              <ImageUpload listType="picture-card" accept="image/*" disabled={isView} maxCount={5} />
            </Form.Item>
          </Col>
        ) : (
          <>
            {isIdentityDocument ? (
              <>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item
                    label={t('collaborator:label.identityFront')}
                    name="identityFront"
                    maxCount={1}
                    rules={[{ required: true }]}
                    valuePropName="fileList"
                    getValueFromEvent={normFile}
                  >
                    <ImageUpload listType="picture-card" accept="image/*" disabled={isView} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item
                    label={t('collaborator:label.identityBack')}
                    name="identityBack"
                    maxCount={1}
                    rules={[{ required: true }]}
                    valuePropName="fileList"
                    getValueFromEvent={normFile}
                  >
                    <ImageUpload listType="picture-card" accept="image/*" disabled={isView} />
                  </Form.Item>
                </Col>
              </>
            ) : (
              <Col xs={24} sm={12} md={6}>
                <Form.Item
                  label={t('collaborator:label.passport')}
                  name="passport"
                  maxCount={1}
                  rules={[{ required: true }]}
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                >
                  <ImageUpload listType="picture-card" accept="image/*" disabled={isView} />
                </Form.Item>
              </Col>
            )}
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={t('collaborator:label.portrait')}
                name="portrait"
                maxCount={1}
                rules={[{ required: true }]}
                valuePropName="fileList"
                getValueFromEvent={normFile}
              >
                <ImageUpload listType="picture-card" maxCount={1} accept="image/*" disabled={isView} />
              </Form.Item>
            </Col>
          </>
        )}
        {!isRegistrationCollaborator && (
          <>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                layout="horizontal"
                name="isElectronicContract"
                valuePropName="checked"
                id="isElectronicContract"
              >
                <Checkbox disabled htmlFor="isElectronicContract">
                  {t('jobtikAccount:label.isElectronicContract')}
                </Checkbox>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="electronicContractImages"
                label={t('jobtikAccount:label.electronicContractImages')}
                valuePropName="fileList"
                getValueFromEvent={normFile}
              >
                <ImageUpload listType="picture-card" accept="image/*" disabled={isView} maxCount={5} />
              </Form.Item>
            </Col>
          </>
        )}
      </Row>
    </Card>
  )
}

export default AccountInfoSection
