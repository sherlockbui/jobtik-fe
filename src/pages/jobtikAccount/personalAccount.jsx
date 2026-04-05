import React from 'react'
import { Card, Form, Input, Row, Col, Checkbox } from 'antd'
import { useTranslation } from 'react-i18next'
import { BASE_STATUS } from '../../utils/constants'
import Select from '../../components/form/Select'
const PersonalAccount = () => {
  const { t } = useTranslation()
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
        <Col xs={24} sm={24} md={8}>
          <Form.Item name="isVerified" layout="horizontal" valuePropName="checked" id="isVerified">
            <Checkbox disabled htmlFor="isVerified">
              {t('jobtikAccount:label.isVerified')}
            </Checkbox>
          </Form.Item>
        </Col>
        <Col xs={24} sm={24} md={8}>
          <Form.Item layout="horizontal" name="isElectronicContract" valuePropName="checked" id="isElectronicContract">
            <Checkbox disabled htmlFor="isElectronicContract">
              {t('jobtikAccount:label.isElectronicContract')}
            </Checkbox>
          </Form.Item>
        </Col>
        <Col xs={24} sm={24} md={24}>
          <Form.Item layout="horizontal" name="isSuper" valuePropName="checked" id="isSuper">
            <Checkbox disabled htmlFor="isSuper">
              {t('jobtikAccount:label.isBodForm')}
            </Checkbox>
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}
export default PersonalAccount
