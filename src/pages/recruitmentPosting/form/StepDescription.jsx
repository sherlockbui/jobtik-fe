import React from 'react'
import { Card, Form } from 'antd'
import { useTranslation } from 'react-i18next'
import RichTextEditor from '../../../components/RichTextEditor'

const StepDescription = ({ isView }) => {
  const { t } = useTranslation()
  return (
    <>
      <Card title={t('recruitmentPosting:form.description')}>
        <Form.Item name="description">
          <RichTextEditor minHeight={200} readOnly={isView} />
        </Form.Item>
      </Card>
      <Card title={t('recruitmentPosting:form.requirement')}>
        <Form.Item name="requirement">
          <RichTextEditor minHeight={200} readOnly={isView} />
        </Form.Item>
      </Card>
      <Card title={t('recruitmentPosting:form.benefits')}>
        <Form.Item name="benefits">
          <RichTextEditor minHeight={200} readOnly={isView} />
        </Form.Item>
      </Card>
    </>
  )
}

export default StepDescription
