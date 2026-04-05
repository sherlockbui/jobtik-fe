import React from 'react'
import { Button, Modal } from 'antd'
import { useTranslation } from 'react-i18next'
import { replacePlaceholders } from './mockData'

const ElectronicContractTemplatePreviewModal = ({ open, onCancel, content, customerType = 'PERSONAL' }) => {
  const { t } = useTranslation()

  // Replace placeholders with mock data
  const previewContent = React.useMemo(() => {
    return replacePlaceholders(content, customerType)
  }, [content, customerType])

  return (
    <Modal
      title={t('common:action.preview')}
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="close" onClick={onCancel} color="primary" variant="outlined">
          {t('common:action.close')}
        </Button>
      ]}
      width={900}
    >
      <div
        style={{
          maxHeight: '70vh',
          overflow: 'auto',
          padding: '16px'
        }}
        dangerouslySetInnerHTML={{ __html: previewContent || '' }}
      />
    </Modal>
  )
}

export default ElectronicContractTemplatePreviewModal
