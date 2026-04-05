import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import Image from '@tiptap/extension-image'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { TableKit } from '@tiptap/extension-table'
import { Button, Dropdown, Space, Tooltip, Modal, Input } from 'antd'
import './RichTextEditor.css'
import Icon from './Icon'
import { useQuery } from '@tanstack/react-query'
import electronicContractTemplateService from '../services/electronicContractTemplateService'
import { useTranslation } from 'react-i18next'
import Table from './table/Table'
import InputNumber from './form/InputNumber'

const RichTextEditor = ({
  value,
  onChange,
  placeholder,
  readOnly = false,
  minHeight = 150,
  fieldOptions = [],
  fieldButtonLabel = 'Chèn trường',
  onEditorReady,
  showContractFields = false,
  customerType = 'PERSONAL'
}) => {
  const [imageModalVisible, setImageModalVisible] = useState(false)
  const [tableModalVisible, setTableModalVisible] = useState(false)
  const [contractFieldsModalVisible, setContractFieldsModalVisible] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [tableRows, setTableRows] = useState(3)
  const [tableCols, setTableCols] = useState(3)
  const [selectedFieldKeys, setSelectedFieldKeys] = useState([])
  const imageInputRef = useRef(null)
  const { t } = useTranslation()

  const [, setTick] = useState(0)

  const editor = useEditor({
    extensions: [
      TableKit,
      StarterKit.configure({
        heading: { levels: [1, 2, 3] }
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        linkOnPaste: true
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph']
      }),
      TableRow,
      TableHeader,
      TableCell,
      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: 'rich-text-editor-image'
        }
      }),
      TaskList,
      TaskItem.configure({
        nested: true
      })
    ],
    content: value || '',
    editable: !readOnly,
    onUpdate: ({ editor: editorInstance }) => {
      if (onChange) {
        onChange(editorInstance.getHTML())
      }
    },
    onSelectionUpdate: () => setTick(t => t + 1),
    onTransaction: () => setTick(t => t + 1)
  })

  useEffect(() => {
    if (!editor) return
    if (value && value !== editor.getHTML() && !editor.isFocused) {
      editor.commands.setContent(value, false)
    }
    if (editor && onEditorReady) {
      onEditorReady(editor)
    }
  }, [value, editor, onEditorReady])

  const setLink = useCallback(() => {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href
    //eslint-disable-next-line no-alert
    const url = window.prompt('Nhập URL', previousUrl)

    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  const insertImage = useCallback(() => {
    if (!editor) return
    setImageModalVisible(true)
    setImageUrl('')
  }, [editor])

  const handleImageOk = useCallback(() => {
    if (!editor || !imageUrl) return
    editor.chain().focus().setImage({ src: imageUrl }).run()
    setImageModalVisible(false)
    setImageUrl('')
  }, [editor, imageUrl])

  const handleImageCancel = useCallback(() => {
    setImageModalVisible(false)
    setImageUrl('')
  }, [])

  const handleImageFileChange = useCallback(event => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = e => {
      const base64 = e.target?.result
      if (base64) {
        setImageUrl(base64)
      }
    }
    reader.readAsDataURL(file)
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }, [])

  const insertTable = useCallback(() => {
    if (!editor) return
    setTableModalVisible(true)
    setTableRows(3)
    setTableCols(3)
  }, [editor])

  const handleTableOk = useCallback(() => {
    if (!editor) return
    editor.chain().focus().insertTable({ rows: tableRows, cols: tableCols, withHeaderRow: true }).run()
    setTableModalVisible(false)
  }, [editor, tableRows, tableCols])

  const handleTableCancel = useCallback(() => {
    setTableModalVisible(false)
  }, [])

  const insertContractField = useCallback(() => {
    if (!editor) return
    setContractFieldsModalVisible(true)
    setSelectedFieldKeys([])
  }, [editor])

  const { data: contractFieldsData, isLoading: isLoadingContractFields } = useQuery({
    queryKey: ['electronicContractFields', customerType],
    queryFn: () => electronicContractTemplateService.getElectronicContractFieldsByCustomerType(customerType),
    enabled: showContractFields && contractFieldsModalVisible
  })

  const contractFields = useMemo(() => contractFieldsData?.data || [], [contractFieldsData?.data])

  const contractFieldsColumns = [
    { title: t('electronicContractTemplate:form.field.fieldLabel'), dataIndex: 'fieldLabel', key: 'fieldLabel' }
  ]

  const handleContractFieldsOk = useCallback(() => {
    if (!editor || selectedFieldKeys.length === 0) {
      setContractFieldsModalVisible(false)
      return
    }
    const selectedFields = contractFields.filter(field => selectedFieldKeys.includes(field.id))
    const fieldCodes = selectedFields.map(field => `{{${field.fieldLabel}}}`).join(' ')
    editor.chain().focus().insertContent(fieldCodes).run()
    setContractFieldsModalVisible(false)
    setSelectedFieldKeys([])
  }, [editor, selectedFieldKeys, contractFields])

  const handleContractFieldsCancel = useCallback(() => {
    setContractFieldsModalVisible(false)
    setSelectedFieldKeys([])
  }, [])

  if (!editor) return null

  // [THÊM MỚI] Hàm kiểm tra xem con trỏ đang ở dòng text loại gì
  const getCurrentBlockLabel = () => {
    if (!editor) return 'Paragraph'
    if (editor.isActive('heading', { level: 1 })) return 'Heading 1'
    if (editor.isActive('heading', { level: 2 })) return 'Heading 2'
    if (editor.isActive('heading', { level: 3 })) return 'Heading 3'
    return 'Paragraph'
  }

  const headingItems = [
    { key: 'paragraph', label: 'Paragraph', onClick: () => editor.chain().focus().setParagraph().run() },
    { key: 'h1', label: 'Heading 1', onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
    { key: 'h2', label: 'Heading 2', onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { key: 'h3', label: 'Heading 3', onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run() }
  ]

  const renderButton = (icon, options) => {
    const { onClick, isActive, disabled, title } = options
    return (
      <Tooltip title={title}>
        <Button type={isActive ? 'primary' : 'text'} size="small" icon={icon} onClick={onClick} disabled={disabled} />
      </Tooltip>
    )
  }

  return (
    <div className="rich-text-editor">
      {!readOnly && (
        <div className="rich-text-editor__toolbar border border-gray-200 rounded-t-md p-2 flex flex-wrap gap-2 bg-gray-50">
          <Space size={4} wrap>
            <Dropdown menu={{ items: headingItems }}>
              {/* [SỬA LẠI] Nút Heading thông minh thay đổi text */}
              <Button size="small" style={{ minWidth: 100 }}>
                {getCurrentBlockLabel()}
              </Button>
            </Dropdown>

            {renderButton(<Icon name="Bold" />, {
              title: 'Đậm',
              isActive: editor.isActive('bold'),
              disabled: !editor.can().chain().focus().toggleBold().run(),
              onClick: () => editor.chain().focus().toggleBold().run()
            })}
            {renderButton(<Icon name="Italic" />, {
              title: 'Nghiêng',
              isActive: editor.isActive('italic'),
              disabled: !editor.can().chain().focus().toggleItalic().run(),
              onClick: () => editor.chain().focus().toggleItalic().run()
            })}
            {renderButton(<Icon name="Underline" />, {
              title: 'Gạch chân',
              isActive: editor.isActive('underline'),
              disabled: !editor.can().chain().focus().toggleUnderline().run(),
              onClick: () => editor.chain().focus().toggleUnderline().run()
            })}
            {renderButton(<Icon name="Strikethrough" />, {
              title: 'Gạch ngang',
              isActive: editor.isActive('strike'),
              disabled: !editor.can().chain().focus().toggleStrike().run(),
              onClick: () => editor.chain().focus().toggleStrike().run()
            })}

            {renderButton(<Icon name="List" />, {
              title: 'Danh sách không thứ tự',
              isActive: editor.isActive('bulletList'),
              onClick: () => editor.chain().focus().toggleBulletList().run()
            })}
            {renderButton(<Icon name="ListOrdered" />, {
              title: 'Danh sách có thứ tự',
              isActive: editor.isActive('orderedList'),
              onClick: () => editor.chain().focus().toggleOrderedList().run()
            })}

            {renderButton(<Icon name="AlignLeft" />, {
              title: 'Căn trái',
              isActive: editor.isActive({ textAlign: 'left' }),
              onClick: () => editor.chain().focus().setTextAlign('left').run()
            })}
            {renderButton(<Icon name="AlignCenter" />, {
              title: 'Căn giữa',
              isActive: editor.isActive({ textAlign: 'center' }),
              onClick: () => editor.chain().focus().setTextAlign('center').run()
            })}
            {renderButton(<Icon name="AlignRight" />, {
              title: 'Căn phải',
              isActive: editor.isActive({ textAlign: 'right' }),
              onClick: () => editor.chain().focus().setTextAlign('right').run()
            })}

            {renderButton(<Icon name="Link" />, {
              title: 'Chèn link',
              isActive: editor.isActive('link'),
              onClick: setLink
            })}
            {renderButton(<Icon name="CheckSquare" />, {
              title: 'Danh sách công việc',
              isActive: editor.isActive('taskList'),
              onClick: () => editor.chain().focus().toggleTaskList().run()
            })}
            {renderButton(<Icon name="Table" />, {
              title: 'Chèn bảng',
              isActive: editor.isActive('table'),
              onClick: insertTable
            })}

            {editor.isActive('table') && (
              <>
                {renderButton(<Icon name="Plus" />, {
                  title: 'Thêm hàng',
                  onClick: () => editor.chain().focus().addRowBefore().run()
                })}
                {renderButton(<Icon name="Trash2" />, {
                  title: 'Xóa hàng',
                  onClick: () => editor.chain().focus().deleteRow().run()
                })}
                {renderButton(<Icon name="Plus" />, {
                  title: 'Thêm cột',
                  onClick: () => editor.chain().focus().addColumnBefore().run()
                })}
                {renderButton(<Icon name="Trash2" />, {
                  title: 'Xóa cột',
                  onClick: () => editor.chain().focus().deleteColumn().run()
                })}
                {renderButton(<Icon name="Trash2" />, {
                  title: 'Xóa bảng',
                  onClick: () => editor.chain().focus().deleteTable().run()
                })}
              </>
            )}

            {renderButton(<Icon name="Image" />, { title: 'Chèn hình ảnh', onClick: insertImage })}
            {showContractFields &&
              renderButton(<Icon name="Hash" />, {
                title: 'Trường động khách hàng doanh nghiệp',
                onClick: insertContractField
              })}

            {fieldOptions && fieldOptions.length > 0 && (
              <Dropdown menu={{ items: fieldOptions }} trigger={['click']}>
                <Button size="small" icon={<Icon name="Clock" />}>
                  {fieldButtonLabel}
                </Button>
              </Dropdown>
            )}

            {renderButton(<Icon name="Undo2" />, {
              title: 'Hoàn tác',
              disabled: !editor.can().chain().focus().undo().run(),
              onClick: () => editor.chain().focus().undo().run()
            })}
            {renderButton(<Icon name="Redo2" />, {
              title: 'Làm lại',
              disabled: !editor.can().chain().focus().redo().run(),
              onClick: () => editor.chain().focus().redo().run()
            })}
          </Space>
        </div>
      )}

      <div
        className="rich-text-editor__content"
        style={{
          border: '1px solid #d9d9d9',
          borderRadius: readOnly ? 6 : '0 0 6px 6px',
          padding: 8,
          minHeight,
          cursor: readOnly ? 'default' : 'text',
          position: 'relative'
        }}
        onClick={e => {
          if (!readOnly && editor && e.target === e.currentTarget) {
            editor.commands.focus()
          }
        }}
      >
        {!value && placeholder && !editor.getText() && (
          <div style={{ position: 'absolute', color: '#bfbfbf', pointerEvents: 'none', top: 8, left: 8 }}>
            {placeholder}
          </div>
        )}
        <EditorContent editor={editor} />
      </div>

      <Modal
        title="Chèn hình ảnh"
        open={imageModalVisible}
        onOk={handleImageOk}
        onCancel={handleImageCancel}
        okText="Chèn"
        cancelText="Hủy"
        okButtonProps={{ disabled: !imageUrl }} // Vô hiệu hóa nút Chèn nếu chưa có ảnh
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Input
            placeholder="Nhập URL hình ảnh"
            value={imageUrl.startsWith('data:image') ? 'Đã chọn ảnh từ máy tính (Xóa đi để nhập URL)' : imageUrl}
            onChange={e => setImageUrl(e.target.value)}
            onPressEnter={handleImageOk}
            disabled={imageUrl.startsWith('data:image')}
            allowClear
            onClear={() => setImageUrl('')}
          />
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: 8 }}>Hoặc tải lên từ máy tính:</span>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              style={{ display: 'none' }}
            />

            <Button
              type="link"
              style={{ padding: 0, textDecoration: 'underline' }}
              onClick={() => imageInputRef.current?.click()}
            >
              Chọn file
            </Button>
            {imageUrl.startsWith('data:image') && (
              <Button
                type="link"
                danger
                style={{ padding: 0, textDecoration: 'underline', marginLeft: 16 }}
                onClick={() => {
                  setImageUrl('')
                  if (imageInputRef.current) imageInputRef.current.value = ''
                }}
              >
                Xóa ảnh
              </Button>
            )}
          </div>
          {imageUrl && (
            <div>
              <img src={imageUrl} alt="Preview" style={{ maxHeight: 200, objectFit: 'contain' }} />
            </div>
          )}
        </Space>
      </Modal>

      <Modal
        title="Chèn bảng"
        open={tableModalVisible}
        onOk={handleTableOk}
        onCancel={handleTableCancel}
        okText="Chèn"
        cancelText="Hủy"
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <span>Số hàng: </span>
            <InputNumber min={1} max={20} value={tableRows} onChange={v => setTableRows(v || 3)} />
          </div>
          <div>
            <span>Số cột: </span>
            <InputNumber min={1} max={20} value={tableCols} onChange={v => setTableCols(v || 3)} />
          </div>
        </Space>
      </Modal>

      <Modal
        title={t('electronicContractTemplate:form.action.insertField')}
        open={contractFieldsModalVisible}
        onOk={handleContractFieldsOk}
        onCancel={handleContractFieldsCancel}
        okText={t('common:action.choose')}
        cancelText={t('common:action.cancel')}
        width={600}
        okButtonProps={{ disabled: selectedFieldKeys.length === 0 }}
      >
        <Table
          columns={contractFieldsColumns}
          dataTable={contractFields}
          loading={isLoadingContractFields}
          noPage={true}
          noCard={true}
          noIndex={false}
          isCommonRowSelect={true}
          selectedRowKeys={selectedFieldKeys}
          setSelectedRowKeys={setSelectedFieldKeys}
          rowKey="id"
        />
      </Modal>
    </div>
  )
}

export default RichTextEditor
