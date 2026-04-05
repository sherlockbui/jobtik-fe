import React, { useEffect, useMemo, useState } from 'react'
import { Layout, Menu, Tooltip, Image } from 'antd'
import { Link, useLocation } from 'react-router-dom'
import AntIcon from '../../components/AntIcon'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
const { Sider } = Layout
const TheLeftBar = ({ isOpen, onClose, isMobileOrTablet, onToggleSidebar, onCollapseChange }) => {
  const [collapse, setCollapse] = useState(false)
  const auth = useSelector(selector => selector.auth)
  const [selectedKey, setSelectedKey] = useState()
  const { t } = useTranslation()

  function getItem(label, key, icon, children) {
    return {
      key,
      icon,
      label,
      children
    }
  }

  const location = useLocation()

  const withTooltip = (content, tooltipText) =>
    tooltipText && tooltipText.length > 25 ? (
      <Tooltip title={tooltipText} color="#1677ff" placement="rightTop">
        {content}
      </Tooltip>
    ) : (
      content
    )

  const buildMenuItem = item => {
    // Dynamic menu name based on code: try to translate using menu:code pattern
    // First try: menu:{code} (e.g., menu:dashboard, menu:menu.management)
    let menuName = item.name
    if (item.code) {
      const codeKey = `menu:${item.code}`
      const translated = t(codeKey, { defaultValue: null })
      if (translated && translated !== codeKey) {
        menuName = translated
      } else {
        menuName = item.name
      }
    } else {
      menuName = item.name
    }

    const title = item.url
      ? withTooltip(<Link to={item.url}>{menuName}</Link>, menuName)
      : withTooltip(menuName, menuName)

    const icon = <AntIcon iconName={item.icon} />

    if (item.children?.length) {
      return getItem(title, `${item.id}`, icon, item.children.map(buildMenuItem))
    }

    return getItem(title, `${item.id}`, icon)
  }

  // Đóng sidebar khi click vào menu item trên mobile và tablet
  const handleMenuClick = () => {
    if (isMobileOrTablet && onClose) {
      onClose()
    }
  }

  // Handle collapse cho cả mobile và desktop
  const handleCollapse = value => {
    if (isMobileOrTablet) {
      // Trên mobile/tablet: toggle mở/đóng thông qua parent
      if (onToggleSidebar) {
        onToggleSidebar()
      }
    } else {
      // Trên desktop: dùng collapse state
      setCollapse(value)
      // Báo cho parent biết collapse state thay đổi
      if (onCollapseChange) {
        onCollapseChange(value)
      }
    }
  }

  // Sync collapse state với parent khi thay đổi
  useEffect(() => {
    if (!isMobileOrTablet && onCollapseChange) {
      onCollapseChange(collapse)
    }
  }, [collapse, isMobileOrTablet, onCollapseChange])

  const { menuParentItems, menuItems } = auth?.user || {}
  const MenuItem = () => {
    const items = menuParentItems?.map(buildMenuItem)

    // Helper function to build key path by traversing parent chain in flat list
    const buildKeyPath = (menuItem, allMenuItems) => {
      if (!menuItem) return null

      const keyParts = [menuItem.id]
      let currentParentId = menuItem.parentId

      // Traverse parent chain to build full path (supports up to 3 levels)
      while (currentParentId) {
        const parent = allMenuItems?.find(item => item.id === currentParentId)
        if (parent) {
          keyParts.unshift(parent.id)
          currentParentId = parent.parentId
        } else {
          break
        }
      }
      return keyParts.join('.')
    }

    useEffect(() => {
      const { pathname } = location
      let key = null
      const pathSegments = pathname.split('/')
      // Search in flat list (menuItems) which has parentId for easy traversal
      const foundItems = menuItems?.filter(item => item.url && pathSegments.includes(item.url.replace('/', '')))
      if (foundItems && foundItems.length > 0) {
        key = buildKeyPath(foundItems[0], menuItems)
      }

      setSelectedKey(key || null)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname, menuItems])
    const menuKeys = useMemo(() => {
      if (!selectedKey) {
        return { defaultKeys: [], selectKeys: [] }
      }

      const dataSplit = selectedKey.split('.')
      const [first, second, third] = dataSplit

      // 3 level: grandparent.parent.child
      if (dataSplit.length === 3) {
        return {
          defaultKeys: [first, second],
          selectKeys: [third]
        }
      }
      // 2 level: parent.child
      if (dataSplit.length === 2) {
        return {
          defaultKeys: [first],
          selectKeys: [second]
        }
      }
      // 1 level: item
      return {
        defaultKeys: [],
        selectKeys: [selectedKey]
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedKey])

    const { defaultKeys, selectKeys } = menuKeys
    return (
      <Menu
        theme="light"
        mode="inline"
        defaultOpenKeys={defaultKeys}
        selectedKeys={selectKeys}
        items={items}
        onClick={handleMenuClick}
      />
    )
  }

  const isCollapsed = isMobileOrTablet ? !isOpen : collapse
  return (
    <div className="flex flex-col h-full">
      <div
        className={`flex items-center border-b border-primary-5 pl-4 bg-primary-5 py-2 px-4${
          isCollapsed ? ' justify-center' : ' justify-start'
        }`}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <Image src="/logo.svg" alt="Logo" preview={false} width={30} height={30.5} style={{ objectFit: 'contain' }} />
          {!isCollapsed && <span className="text-white ml-3 text-xl font-bold">JobTik</span>}
        </Link>
      </div>
      <div className="bg-white h-[96vh] m-5">
        <Sider width={250} collapsed={isCollapsed} collapsible={true} onCollapse={handleCollapse} theme="light">
          <div className="sider-body max-h-screen" style={{ flex: 1, overflow: 'auto' }}>
            <MenuItem />
          </div>
        </Sider>
      </div>
    </div>
  )
}

export default TheLeftBar
