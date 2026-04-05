import { Button, Modal, Space, Table } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AntIcon from '../../../components/AntIcon'

const GrantMenuToRole = React.memo(props => {
  const { t } = useTranslation()
  const { dataTable, isOpen, editingObject, onOk, onCancel, state } = props
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [data, setData] = useState([])

  useEffect(() => {
    const buildMenuTree = () => {
      if (!dataTable) return []
      const menuParent = {}
      const menuChild = {}
      dataTable.forEach(item => {
        const itemCopy = { ...item, key: item.id }
        if (item.parentId === null) {
          menuParent[item.id] = { ...itemCopy, children: [] }
        } else {
          if (itemCopy.url === null) itemCopy.children = []
          menuChild[item.parentId] = menuChild[item.parentId] ? [...menuChild[item.parentId], itemCopy] : [itemCopy]
        }
      })
      Object.keys(menuChild).forEach(key => {
        const menuChildHasChildren = menuChild[key].filter(ele => Object.prototype.hasOwnProperty.call(ele, 'children'))
        menuChildHasChildren.forEach(ele => {
          //eslint-disable-next-line no-param-reassign
          ele.children = menuChild[ele.id] || []
        })
      })

      const menuTree = Object.keys(menuParent).map(key => ({
        ...menuParent[key],
        children: menuChild[key] || []
      }))

      // Set selected keys including parent keys if all children are selected
      const selectedKeys = editingObject?.menuItems?.map(ele => ele.id) || []
      menuTree.forEach(item => {
        if (item.children?.length > 0 && item.children.every(ele => selectedKeys.includes(ele.id))) {
          selectedKeys.push(item.id)
        }
      })
      setSelectedRowKeys(selectedKeys)
      return menuTree
    }
    setData(buildMenuTree())
  }, [editingObject, dataTable])

  const onSelect = (record, selected) => {
    let newSelectedRowKeys = [...selectedRowKeys]

    // Nếu là parent (có children)
    if (Object.prototype.hasOwnProperty.call(record, 'children') && record.children?.length > 0) {
      const children = record.children.map(child => child.id)

      if (selected) {
        // Select parent: tự động select tất cả children
        newSelectedRowKeys = [...new Set([...newSelectedRowKeys, record.id, ...children])]
      } else {
        // Deselect parent: tự động deselect tất cả children
        newSelectedRowKeys = newSelectedRowKeys.filter(key => !children.includes(key) && key !== record.id)
      }
    } else {
      // Nếu là child (menu item)
      const parentRecord = data.find(ele => ele.children && ele.children.some(child => child.id === record.id))

      if (selected) {
        // Select child: thêm child vào selected
        newSelectedRowKeys.push(record.id)

        // Kiểm tra nếu tất cả children của parent đã được select thì select parent
        if (parentRecord) {
          const allChildrenIds = parentRecord.children.map(child => child.id)
          const selectedChildren = newSelectedRowKeys.filter(key => allChildrenIds.includes(key))

          // Nếu tất cả children đã được select thì thêm parent
          if (selectedChildren.length === allChildrenIds.length) {
            newSelectedRowKeys.push(parentRecord.id)
          }
        }
      } else {
        // Deselect child: xóa child và parent (nếu có)
        newSelectedRowKeys = newSelectedRowKeys.filter(key => key !== record.id && key !== parentRecord?.id)
      }
    }

    setSelectedRowKeys(newSelectedRowKeys)
  }

  const onSelectAll = selected => {
    // Lấy toàn bộ key parent + children hiện có trong bảng
    const allKeysInTable = data.reduce((acc, parent) => {
      acc.push(parent.id)
      if (parent.children && parent.children.length > 0) {
        acc.push(...parent.children.map(child => child.id))
      }
      return acc
    }, [])

    if (selected) {
      // Chọn tất cả: parent + toàn bộ children
      setSelectedRowKeys(prev => Array.from(new Set([...prev, ...allKeysInTable])))
    } else {
      // Bỏ chọn tất cả: bỏ cả parent và children
      setSelectedRowKeys(prev => prev.filter(key => !allKeysInTable.includes(key)))
    }
  }
  // Helper function to translate menu name based on code
  const translateMenuName = useCallback(
    record => {
      let menuName = record.name
      if (record.code) {
        const codeKey = `menu.${record.code}`
        const codeKeyLower = `menu.${record.code.toLowerCase()}`
        const translated = t(codeKey, { defaultValue: null })
        if (translated && translated !== codeKey) {
          menuName = translated
        } else {
          const translatedLower = t(codeKeyLower, { defaultValue: null })
          if (translatedLower && translatedLower !== codeKeyLower) {
            menuName = translatedLower
          } else {
            // Try direct translation with name
            menuName = t(record.name, { defaultValue: record.name })
          }
        }
      } else {
        menuName = t(record.name, { defaultValue: record.name })
      }
      return menuName
    },
    [t]
  )

  const rowSelection = {
    selectedRowKeys,
    onSelect,
    onSelectAll
  }
  const columns = useMemo(
    () => [
      {
        title: t('role:grantMenu.field.code'),
        dataIndex: 'code'
      },
      {
        title: t('role:grantMenu.field.name'),
        dataIndex: 'name',
        render: (_, record) => translateMenuName(record)
      },
      {
        title: t('role:grantMenu.field.url'),
        dataIndex: 'url'
      },
      {
        title: t('role:grantMenu.field.icon'),
        dataIndex: 'icon',
        render: (_, record) => {
          return <AntIcon iconName={record.icon} />
        }
      }
    ],
    [translateMenuName, t]
  )

  return (
    <Modal
      title={t('role:grantMenu.title')}
      width={850}
      open={isOpen}
      className="modal-xlarge"
      onCancel={onCancel}
      footer={[
        <Space key="space">
          <Button key="cancel" onClick={onCancel} color="primary" variant="outlined">
            {t('common:action.cancel')}
          </Button>
          <Button
            type="primary"
            onClick={() => onOk(editingObject.id, selectedRowKeys)}
            color="primary"
            loading={state.isLoadingButton}
          >
            {t('common:action.save')}
          </Button>
        </Space>
      ]}
    >
      <Table dataSource={data} rowSelection={rowSelection} columns={columns} />
    </Modal>
  )
})
export default GrantMenuToRole
