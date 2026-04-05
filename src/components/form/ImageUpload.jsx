import React, { useState, useMemo } from 'react'
import { Image, Upload } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { getBase64 } from '../../utils'
import PropTypes from 'prop-types'

/**
 * ImageUpload - Component upload hình ảnh với preview
 */
const ImageUpload = ({
  maxCount = 1,
  accept = 'image/*',
  disabled = false,
  listType = 'picture-card',
  beforeUpload = () => false,
  onChange,
  fileList,
  onPreview
}) => {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')

  const displayFileList = useMemo(() => {
    if (!fileList || fileList.length === 0) return []
    return fileList.map(file => {
      if (file.url && !file.thumbUrl) return { ...file, thumbUrl: file.url }
      return file
    })
  }, [fileList])

  const handlePreview = async file => {
    const fileCopy = { ...file }
    if (!fileCopy.url && !fileCopy.preview && fileCopy.originFileObj) {
      fileCopy.preview = await getBase64(fileCopy.originFileObj)
    }
    setPreviewImage(fileCopy.url || fileCopy.preview)
    setPreviewOpen(true)
  }

  const handlePreviewChange = visible => {
    setPreviewOpen(visible)
    if (!visible) setPreviewImage('')
  }

  return (
    <>
      <Upload
        listType={listType}
        maxCount={maxCount}
        beforeUpload={beforeUpload}
        onPreview={onPreview || handlePreview}
        accept={accept}
        disabled={disabled}
        onChange={onChange}
        fileList={displayFileList}
      >
        {displayFileList?.length >= maxCount ? null : (
          <button style={{ border: 0, background: 'none' }} type="button">
            <PlusOutlined />
          </button>
        )}
      </Upload>
      {previewOpen && (
        <Image
          wrapperStyle={{ display: 'none' }}
          preview={{
            visible: previewOpen,
            onVisibleChange: handlePreviewChange,
            afterOpenChange: visible => !visible && setPreviewImage('')
          }}
          src={previewImage}
        />
      )}
    </>
  )
}

ImageUpload.propTypes = {
  maxCount: PropTypes.number,
  accept: PropTypes.string,
  disabled: PropTypes.bool,
  listType: PropTypes.oneOf(['text', 'picture', 'picture-card']),
  beforeUpload: PropTypes.func,
  onChange: PropTypes.func,
  fileList: PropTypes.array,
  onPreview: PropTypes.func
}

export default ImageUpload
