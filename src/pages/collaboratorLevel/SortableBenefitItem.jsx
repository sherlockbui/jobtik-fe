import React, { useState } from 'react'
import { Button, Form, Input, List } from 'antd'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Icon from '../../components/Icon'

const SortableBenefitItem = ({ id, index, isView, t, form }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: isView
  })
  const [isHovering, setIsHovering] = useState(false)

  const dragTransform = CSS.Transform.toString(transform)
  const scaleTransform = isDragging ? 'scale(1.02)' : 'scale(1)'
  const combinedTransform = dragTransform ? `${dragTransform} ${scaleTransform}` : scaleTransform

  const style = {
    transform: combinedTransform,
    transition: isDragging
      ? 'none'
      : transition || 'transform 200ms cubic-bezier(0.2, 0, 0.2, 1), opacity 200ms ease-in-out',
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 1000 : 1
  }

  return (
    <div ref={setNodeRef} style={style}>
      <List.Item
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #f0f0f0',
          cursor: isDragging ? 'grabbing' : 'default',
          backgroundColor: isDragging ? '#f0f7ff' : 'transparent',
          borderRadius: isDragging ? '8px' : '0',
          boxShadow: isDragging ? '0 4px 12px rgba(0, 0, 0, 0.15), 0 2px 4px rgba(0, 0, 0, 0.1)' : 'none',
          transition:
            'background-color 200ms ease-in-out, box-shadow 200ms ease-in-out, border-radius 200ms ease-in-out'
        }}
      >
        <div className="flex items-center w-full gap-2">
          <Button
            {...attributes}
            {...listeners}
            type="text"
            className="cursor-grab"
            style={{
              color: isHovering && !isDragging ? '#1890ff' : '#4DB9E9',
              transition: 'transform 150ms ease-in-out, color 150ms ease-in-out',
              transform: isDragging || isHovering ? 'scale(1.1)' : 'scale(1)'
            }}
            onMouseDown={e => {
              // Prevent input focus when dragging
              e.stopPropagation()
            }}
            onMouseEnter={() => {
              if (!isDragging) {
                setIsHovering(true)
              }
            }}
            onMouseLeave={() => {
              setIsHovering(false)
            }}
            icon={<Icon name="Gift" size={24} color={isDragging || isHovering ? '#1890ff' : '#4DB9E9'} />}
          />
          <div className="flex-1">
            <Form.Item
              name={[index, 'name']}
              rules={[{ required: true }, { whitespace: true }, { max: 255 }]}
              className="mb-0"
            >
              <Input placeholder={t('collaboratorLevel:form.benefit.name')} disabled={isView} bordered={false} />
            </Form.Item>
          </div>
          {!isView && (
            <Button
              danger
              icon={<Icon name="Trash2" />}
              onClick={() => {
                const currentBenefits = form.getFieldValue('benefits') || []
                form.setFieldsValue({
                  benefits: currentBenefits.filter((_, i) => i !== index)
                })
              }}
            />
          )}
        </div>
      </List.Item>
    </div>
  )
}

export default SortableBenefitItem
