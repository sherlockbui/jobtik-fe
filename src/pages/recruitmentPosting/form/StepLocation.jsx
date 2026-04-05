import React, { useMemo, useState } from 'react'
import {
  App,
  Badge,
  Button,
  Card,
  Collapse,
  Form,
  Input,
  InputNumber as AntdInputNumber,
  Space,
  Typography
} from 'antd'
import { Check, ChevronRight, Map, MapPin, Pencil, Trash2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import AddLocationSection from './AddLocationSection.jsx'
import './StepLocation.css'

const { Text } = Typography
const { Panel } = Collapse

const StepLocation = ({ isView, form }) => {
  const { t } = useTranslation()
  const { notification } = App.useApp()

  const [editingIndex, setEditingIndex] = useState(null)
  const [cacheData, setCacheData] = useState(null)

  const rawPostingAddresses = Form.useWatch('postingAddresses', form)

  const postingAddresses = useMemo(() => rawPostingAddresses || [], [rawPostingAddresses])

  const groupedLocations = useMemo(() => {
    const tree = {}
    postingAddresses.forEach((item, index) => {
      if (!item) return
      const { cityId, cityName, districtId, districtName, wardId, wardName, quantity } = item
      if (!tree[cityId]) tree[cityId] = { id: cityId, name: cityName, total: 0, districts: {} }
      tree[cityId].total += Number(quantity) || 0
      const dKey = districtId || 'merged_district'
      const dName = districtId ? districtName : ''
      if (!tree[cityId].districts[dKey])
        tree[cityId].districts[dKey] = { id: dKey, name: dName, isMergedNode: !districtId, wards: {} }
      if (!tree[cityId].districts[dKey].wards[wardId])
        tree[cityId].districts[dKey].wards[wardId] = { id: wardId, name: wardName, items: [] }
      tree[cityId].districts[dKey].wards[wardId].items.push({ ...item, originalIndex: index })
    })
    return tree
  }, [postingAddresses])

  const startEdit = (index, record) => {
    setEditingIndex(index)
    setCacheData({ ...record })
  }

  const cancelEdit = () => {
    if (cacheData && editingIndex !== null) {
      const currentList = form.getFieldValue('postingAddresses')
      currentList[editingIndex] = cacheData
      form.setFieldValue('postingAddresses', currentList)
    }
    setEditingIndex(null)
    setCacheData(null)
  }

  const saveEdit = async () => {
    try {
      await form.validateFields([
        ['postingAddresses', editingIndex, 'addressDetail'],
        ['postingAddresses', editingIndex, 'quantity']
      ])
      setEditingIndex(null)
      setCacheData(null)
      notification.success({ message: t('common:message.updateSuccess') })
    } catch (error) {
      notification.error({ description: t(error?.response?.data?.message) })
    }
  }

  const handleDelete = (removeFn, index) => {
    removeFn(index)
    if (editingIndex === index) setEditingIndex(null)
  }

  return (
    <>
      <Form.List name="postingAddresses">
        {(fields, { add, remove }) => (
          <>
            {!isView && <AddLocationSection onAdd={newItem => add(newItem)} t={t} existingList={postingAddresses} />}

            <Card title={t('recruitmentPosting:form.addedLocations')}>
              {postingAddresses.length === 0 ? (
                <></>
              ) : (
                <Collapse
                  className="city-collapse"
                  expandIconPosition="start"
                  ghost
                  defaultActiveKey={Object.keys(groupedLocations)}
                  expandIcon={({ isActive }) => (
                    <ChevronRight
                      size={16}
                      className={`
                        transition-all duration-200
                        ${isActive ? 'rotate-90' : 'rotate-0'}
                        text-green-800
                      `}
                    />
                  )}
                >
                  {Object.values(groupedLocations).map(city => (
                    <Panel
                      key={city.id}
                      header={
                        <div className="flex w-full items-center justify-between">
                          <Space>
                            <Map size={21} strokeWidth={2} />
                            <span className="uppercase">{city.name}</span>
                          </Space>
                          <Badge
                            count={city.total}
                            overflowCount={2000000000}
                            style={{ backgroundColor: '#22c55e', color: '#fff', boxShadow: 'none' }}
                            showZero
                          />
                        </div>
                      }
                    >
                      <div className="tree-line-container">
                        {Object.values(city.districts).map(district => {
                          const wardsList = Object.values(district.wards).map(ward => (
                            <Collapse
                              key={ward.id}
                              ghost
                              className="tree-collapse"
                              defaultActiveKey={[ward.id]}
                              expandIcon={({ isActive }) => (
                                <ChevronRight
                                  size={14}
                                  className={`text-gray-500 transition-transform duration-200 ${isActive ? 'rotate-90' : ''}`}
                                />
                              )}
                            >
                              <Panel
                                key={ward.id}
                                header={
                                  <Space>
                                    {district.isMergedNode && (
                                      <MapPin size={20} className="text-gray-500" style={{ color: '#4b5563' }} />
                                    )}
                                    <span className="font-semibold text-sm text-gray-800">{ward.name}</span>
                                  </Space>
                                }
                              >
                                <div className="pl-6 border-l border-gray-200 ml-1.5">
                                  {ward.items.map(loc => {
                                    const isEditing = editingIndex === loc.originalIndex
                                    const isOtherEditing = editingIndex !== null && !isEditing

                                    return (
                                      <div
                                        key={loc.originalIndex}
                                        className={`location-item-row ${isEditing ? 'is-editing' : ''} ${isOtherEditing ? 'row-disabled' : ''}`}
                                      >
                                        {isEditing ? (
                                          <div className="edit-row-container">
                                            <div className="edit-col-address">
                                              <Form.Item
                                                name={[loc.originalIndex, 'addressDetail']}
                                                className="hidden-errors"
                                                rules={[{ required: true }, { max: 255 }]}
                                              >
                                                <Input
                                                  className="custom-edit-input"
                                                  placeholder="Địa điểm tuyển dụng..."
                                                  autoFocus
                                                />
                                              </Form.Item>
                                            </div>
                                            <div className="edit-col-quantity">
                                              <span className="text-[13px] font-medium text-[#555] whitespace-nowrap leading-8">
                                                {t('recruitmentPosting:form.quantityShort', 'SL')}:
                                              </span>
                                              <Form.Item
                                                name={[loc.originalIndex, 'quantity']}
                                                className="hidden-errors m-0"
                                                rules={[{ required: true }]}
                                              >
                                                <AntdInputNumber
                                                  className="w-20 [&_input]:text-center"
                                                  controls={false}
                                                  min={1}
                                                  max={2000000000}
                                                  placeholder="0"
                                                />
                                              </Form.Item>
                                            </div>
                                            <div className="edit-col-actions">
                                              <Button
                                                type="text"
                                                size="small"
                                                icon={<Check size={18} color="#22c55e" />}
                                                onClick={saveEdit}
                                                style={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center'
                                                }}
                                              />
                                              <Button
                                                type="text"
                                                size="small"
                                                icon={<X size={18} color="#ef4444" />}
                                                onClick={cancelEdit}
                                                style={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center'
                                                }}
                                              />
                                            </div>
                                          </div>
                                        ) : (
                                          <>
                                            <div className="flex-1 mr-4">
                                              <Text className="text-gray-800">{loc.addressDetail}</Text>
                                            </div>
                                            <div className="flex items-center gap-3">
                                              {isView && loc.code && (
                                                <div className="sl-badge-box-view">
                                                  <span className="sl-badge-value">{loc.code}</span>
                                                </div>
                                              )}
                                              <div className="sl-badge-box-view">
                                                <span className="sl-badge-label">
                                                  {t('recruitmentPosting:form.quantityShort', 'SL')}:
                                                </span>
                                                <span className="sl-badge-value">{loc.quantity}</span>
                                              </div>
                                              {!isView && (
                                                <div className="flex gap-2">
                                                  <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<Pencil size={14} color="#0ea5e9" />}
                                                    onClick={() => startEdit(loc.originalIndex, loc)}
                                                    className="flex items-center justify-center"
                                                  />
                                                  <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<Trash2 size={14} color="#ef4444" />}
                                                    onClick={() => handleDelete(remove, loc.originalIndex)}
                                                    className="flex items-center justify-center"
                                                  />
                                                </div>
                                              )}
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    )
                                  })}
                                </div>
                              </Panel>
                            </Collapse>
                          ))

                          if (district.isMergedNode) {
                            return <div key={district.id}>{wardsList}</div>
                          }

                          return (
                            <Collapse
                              key={district.id}
                              ghost
                              className="tree-collapse"
                              defaultActiveKey={[district.id]}
                              expandIcon={({ isActive }) => (
                                <ChevronRight
                                  size={16}
                                  style={{
                                    transform: isActive ? 'rotate(90deg)' : 'rotate(0deg)',
                                    transition: '0.2s',
                                    color: '#4b5563'
                                  }}
                                />
                              )}
                            >
                              <Panel
                                key={district.id}
                                header={
                                  <Space>
                                    <MapPin size={20} className="text-gray-600" />
                                    <span className="font-semibold text-gray-800">{district.name}</span>
                                  </Space>
                                }
                              >
                                <div className="tree-line-container">{wardsList}</div>
                              </Panel>
                            </Collapse>
                          )
                        })}
                      </div>
                    </Panel>
                  ))}
                </Collapse>
              )}
            </Card>
          </>
        )}
      </Form.List>
    </>
  )
}
export default StepLocation
