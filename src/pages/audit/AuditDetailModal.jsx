import React from 'react'
import { Modal } from 'antd'

const AuditDetailModal = ({ open, onCancel, detailRecord, detailModalContent, isLoadingDetail, t }) => {
  const title = detailRecord
    ? `${detailRecord._mode === 'diff' ? t('audit:detailModal.diffTitle') : t('audit:detailModal.title')} #${
        detailRecord.auditableId ?? ''
      }`
    : t('audit:detailModal.title')

  const width = detailRecord?._mode === 'diff' ? 900 : 720

  return (
    <Modal title={title} open={open} onCancel={onCancel} footer={null} width={width}>
      {isLoadingDetail ? (
        <div style={{ textAlign: 'center', padding: 24 }}>{t('common:loading')}</div>
      ) : (
        detailModalContent
      )}
    </Modal>
  )
}

export default AuditDetailModal
