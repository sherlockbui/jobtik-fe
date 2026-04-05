import React, { useState } from 'react'
import { Popover, Image, Skeleton } from 'antd'
import { getAbsoluteMediaUrl } from '../utils'
import PropTypes from 'prop-types'

/**
 * ImagePopover - Component hiển thị ảnh trong Popover với Skeleton loading
 * Backend trả full URL, dùng trực tiếp không gọi API lấy ảnh.
 *
 * @param {Object} props
 * @param {string} props.imageUrl - URL của ảnh (full URL từ backend hoặc relative)
 * @param {string} props.alt - Alt text cho ảnh
 * @param {string} props.title - Title của popover
 * @param {string} props.placement - Vị trí của popover (default: 'top')
 * @param {string} props.trigger - Trigger event (default: 'click')
 * @param {React.ReactNode} props.children - Component con (thường là button)
 * @param {number} props.maxWidth - Max width của ảnh (default: 300)
 * @param {number} props.maxHeight - Max height của ảnh (default: 300)
 */
const ImagePopover = ({
  imageUrl,
  alt = '',
  title = '',
  placement = 'topRight',
  trigger = 'click',
  children,
  maxWidth = 300,
  maxHeight = 300
}) => {
  if (!imageUrl) {
    return null
  }

  const imageSrc = imageUrl.startsWith('http') ? imageUrl : getAbsoluteMediaUrl(imageUrl)

  const PopoverContent = () => {
    const [imageLoaded, setImageLoaded] = useState(false)

    const handleImageLoad = () => {
      setImageLoaded(true)
    }

    const handleImageError = () => {
      setImageLoaded(true)
    }

    return (
      <div style={{ position: 'relative', minWidth: 200, minHeight: 200 }}>
        {!imageLoaded && (
          <Skeleton.Image
            active
            style={{
              width: maxWidth,
              height: maxHeight,
              minWidth: 200,
              minHeight: 200
            }}
          />
        )}
        <Image
          src={imageSrc}
          alt={alt}
          style={{
            maxWidth,
            maxHeight,
            display: imageLoaded ? 'block' : 'none',
            width: 500,
            height: 'auto'
          }}
          onLoad={handleImageLoad}
          onError={handleImageError}
        />
      </div>
    )
  }

  return (
    <Popover content={<PopoverContent />} trigger={trigger} placement={placement} title={title}>
      {children}
    </Popover>
  )
}

ImagePopover.propTypes = {
  imageUrl: PropTypes.string,
  alt: PropTypes.string,
  title: PropTypes.string,
  placement: PropTypes.oneOf([
    'top',
    'bottom',
    'left',
    'right',
    'topLeft',
    'topRight',
    'bottomLeft',
    'bottomRight',
    'leftTop',
    'leftBottom',
    'rightTop',
    'rightBottom'
  ]),
  trigger: PropTypes.oneOf(['click', 'hover', 'focus']),
  children: PropTypes.node.isRequired,
  maxWidth: PropTypes.number,
  maxHeight: PropTypes.number
}

export default ImagePopover
