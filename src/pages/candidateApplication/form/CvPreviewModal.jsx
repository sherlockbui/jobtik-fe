import { Button, Modal } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Document, Page } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

const CvPreviewModal = ({ open, onClose, cvPreviewUrl, candidateName, t }) => {
  const [pdfSize, setPdfSize] = useState({ width: 0, height: 0 })
  const [pdf, setPdf] = useState(null)
  const [numPages, setNumPages] = useState(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!cvPreviewUrl) {
      setPdf(null)
      setNumPages(null)
      setPdfSize({ width: 0, height: 0 })
      setLoadError(false)
    }
  }, [cvPreviewUrl])

  const onLoadSuccess = useCallback(async pdfDoc => {
    try {
      setNumPages(pdfDoc.numPages)
      const page = await pdfDoc.getPage(1)
      const viewport = page.getViewport({ scale: 1 })
      setPdfSize({ width: viewport.width, height: viewport.height })
      setPdf(pdfDoc)
      setLoadError(false)
    } catch (_error) {
      setLoadError(true)
    }
  }, [])

  const onLoadError = useCallback(() => {
    setLoadError(true)
  }, [])

  const modalSize = useMemo(() => {
    // Kích thước mặc định nếu chưa load được
    if (pdfSize.width <= 0 || pdfSize.height <= 0) return { width: 794 * 0.7 }

    const TARGET_SCALE = 1.3 // Yêu cầu hiển thị 70% so với width thật
    const maxW = typeof window !== 'undefined' ? window.innerWidth * 0.9 : 800

    // Đề phòng trường hợp 70% vẫn lớn hơn màn hình (mobile)
    const screenScale = maxW / pdfSize.width
    const scale = Math.min(TARGET_SCALE, screenScale)

    return {
      width: Math.round(pdfSize.width * scale)
    }
  }, [pdfSize.width, pdfSize.height])

  const handleClose = useCallback(() => {
    setPdfSize({ width: 0, height: 0 })
    setPdf(null)
    setNumPages(null)
    setLoadError(false)
    onClose()
  }, [onClose])

  return (
    <Modal
      title={t('candidateApplication:form.cvPreviewTitle', { name: candidateName || '' })}
      open={open}
      onCancel={handleClose}
      destroyOnClose={true}
      footer={[
        <Button key="close" onClick={handleClose}>
          {t('common:action.close')}
        </Button>
      ]}
      width={modalSize.width + 48}
      style={{ top: 24, maxWidth: '95vw' }}
      styles={{
        body: {
          padding: '16px 0',
          overflowY: 'auto',
          overflowX: 'hidden',
          maxHeight: 'calc(85vh - 55px)',
          backgroundColor: '#f0f2f5',
          display: 'flex',
          justifyContent: 'center'
        }
      }}
    >
      {cvPreviewUrl && (
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          {loadError ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>
              {t('candidateApplication:form.cv')} – {t('common:error.unknown')}
            </div>
          ) : (
            <Document
              file={cvPreviewUrl}
              onLoadSuccess={onLoadSuccess}
              onLoadError={onLoadError}
              loading={<div style={{ padding: 48, textAlign: 'center', color: '#999' }}>{t('common:loading')}</div>}
            >
              {pdf && numPages && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {Array.from(new Array(numPages), (el, index) => (
                    <div
                      key={`page_${index + 1}`}
                      style={{
                        marginBottom: index !== numPages - 1 ? 16 : 0,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        backgroundColor: '#fff'
                      }}
                    >
                      <Page
                        pdf={pdf}
                        pageNumber={index + 1}
                        width={modalSize.width}
                        renderTextLayer={true}
                        renderAnnotationLayer={true}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Document>
          )}
        </div>
      )}
    </Modal>
  )
}

export default CvPreviewModal
