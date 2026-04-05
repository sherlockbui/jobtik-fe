import React from 'react'
import { Button, Modal, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import Icon from '../../components/Icon'
import { getAbsoluteMediaUrl } from '../../utils'
import '../../components/RichTextEditor.css'

const PolicyPreviewModal = ({ open, onCancel, contentType, content, document, onDownload }) => {
  const { t } = useTranslation()

  return (
    <Modal
      title={t('common:action.preview')}
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="close" onClick={onCancel} color="primary" variant="outlined">
          {t('common:action.close')}
        </Button>,
        contentType === 'file' && (
          <Button key="download" type="primary" icon={<Icon name="Download" />} onClick={onDownload}>
            {t('common:action.download')}
          </Button>
        )
      ].filter(Boolean)}
      width={contentType === 'richtext' ? 800 : 600}
    >
      {contentType === 'richtext' ? (
        <div
          className="rich-text-editor__content"
          style={{
            maxHeight: '70vh',
            overflow: 'auto',
            padding: '0 12px'
          }}
        >
          <div className="ProseMirror" dangerouslySetInnerHTML={{ __html: content || '' }} />
        </div>
      ) : (
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {document ? (
            <>
              <div>
                <strong>{t('policy:form.field.document')}:</strong>
              </div>
              <div>
                <iframe
                  src={document ? getAbsoluteMediaUrl(document) : undefined}
                  style={{
                    width: '100%',
                    height: '500px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px'
                  }}
                  title="Document Preview"
                />
              </div>
              <div>
                <Button type="link" icon={<Icon name="ExternalLink" />} onClick={onDownload}>
                  {t('common:action.download')}
                </Button>
              </div>
            </>
          ) : (
            <div>{t('policy:form.message.noDocument')}</div>
          )}
        </Space>
      )}
    </Modal>
  )
}

export default PolicyPreviewModal
