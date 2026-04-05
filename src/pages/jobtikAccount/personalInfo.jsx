import { Card, Form, Input, Row, Col } from 'antd'
import { useTranslation } from 'react-i18next'
const { TextArea } = Input
const PersonalInfo = props => {
  const { isView } = props
  const { t } = useTranslation()

  return (
    <Card title={t('jobtikAccount:form.accountInfo')}>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:table.id')} name="id">
            <Input disabled placeholder={t('jobtikAccount:table.id')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.fullName')}
            name="fullName"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.fullName')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.phoneNumber')} name="phoneNumber">
            <Input disabled placeholder={t('jobtikAccount:placeholder.phoneNumber')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.email')}
            name="email"
            rules={[{ type: 'email' }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.email')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item label={t('jobtikAccount:label.note')} name="note">
            <TextArea disabled={isView} placeholder={t('jobtikAccount:placeholder.note')} />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}
export default PersonalInfo
