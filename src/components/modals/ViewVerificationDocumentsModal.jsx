import React, { useEffect, useState } from 'react'
import { Button, Empty, Image, Modal, Skeleton, Space, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { getAbsoluteMediaUrl } from '../../utils'
import registrationCollaboratorService from '../../services/registrationCollaboratorService'

/** Map API media type (backend) -> i18n key (registrationCollaborator:verificationDoc.xxx) */
const MEDIA_TYPE_LABEL_KEY = {
  portraits: 'registrationCollaborator:verificationDoc.portrait',
  frontIdentities: 'registrationCollaborator:verificationDoc.frontIdentity',
  backIdentities: 'registrationCollaborator:verificationDoc.backIdentity',
  passports: 'registrationCollaborator:verificationDoc.passport',
  businessRegistrations: 'registrationCollaborator:verificationDoc.businessDocument',
  electronicContracts: 'registrationCollaborator:verificationDoc.electronicContract'
}

/**
 * Modal xem tài liệu xác thực theo loại:
 * - Doanh nghiệp: chỉ tài liệu xác thực
 * - Cá nhân (CCCD): căn cước mặt trước, mặt sau, ảnh khuôn mặt
 * - Cá nhân (hộ chiếu): ảnh hộ chiếu, ảnh khuôn mặt
 */
const ViewVerificationDocumentsModal = ({ open, onCancel, collaboratorId }) => {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({ customerType: '', documents: [] })

  useEffect(() => {
    if (!open || !collaboratorId) {
      setData({ customerType: '', documents: [] })
      return
    }
    setLoading(true)
    registrationCollaboratorService
      .getMedia(collaboratorId)
      .then(res => {
        const payload = res?.data ?? res
        const rawDocs = Array.isArray(payload?.documents) ? payload.documents : []
        const documents = rawDocs.map(doc => ({
          ...doc,
          labelKey: MEDIA_TYPE_LABEL_KEY[doc.type] ?? doc.labelKey
        }))
        setData({
          customerType: payload?.customerType ?? '',
          documents
        })
      })
      .catch(() => setData({ customerType: '', documents: [] }))
      .finally(() => setLoading(false))
  }, [open, collaboratorId])

  return (
    <Modal
      title={t('registrationCollaborator:verificationDoc.modalTitle')}
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="close" type="primary" onClick={onCancel}>
          {t('registrationCollaborator:verificationDoc.close')}
        </Button>
      ]}
      width={640}
    >
      {loading && <Skeleton active paragraph={{ rows: 6 }} />}
      {!loading && data.documents.length === 0 && (
        <Empty description={t('registrationCollaborator:verificationDoc.noDocuments')} />
      )}
      {!loading && data.documents.length > 0 && (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {data.documents.map((doc, index) => {
            const labelKey = doc.labelKey || 'registrationCollaborator:verificationDoc.noDocuments'
            return (
              <Space key={`${doc.type}-${index}`} direction="vertical" size="small" style={{ width: '100%' }}>
                <Typography.Text strong>
                  {index + 1}. {t(labelKey)}
                </Typography.Text>
                {doc.url ? (
                  <Image
                    src={getAbsoluteMediaUrl(doc.url)}
                    alt={t(labelKey)}
                    style={{ maxWidth: '100%', borderRadius: 8 }}
                  />
                ) : (
                  <Empty description={t('registrationCollaborator:verificationDoc.noDocuments')} />
                )}
              </Space>
            )
          })}
        </Space>
      )}
    </Modal>
  )
}

export default ViewVerificationDocumentsModal
