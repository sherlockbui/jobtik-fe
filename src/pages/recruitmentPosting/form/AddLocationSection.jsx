import React, { useEffect } from 'react'
import { Button, Card, Col, Form, Input, Row } from 'antd'
import { Plus } from 'lucide-react'
import Select from '../../../components/form/Select'
import InputNumber from '../../../components/form/InputNumber'
import { PROVINCE_API } from '../../../services/provinceService'
import { DISTRICT_API } from '../../../services/districtService'
import { COMMUNE_API } from '../../../services/communeService'
import { ADDRESS_MERGE_TYPE } from '../../../utils/constants'

const AddLocationSection = ({ onAdd, t, existingList = [] }) => {
  const [form] = Form.useForm()

  const addressType = Form.useWatch('addressType', form)
  const cityId = Form.useWatch('cityId', form)
  const districtId = Form.useWatch('districtId', form)

  const isMerged = addressType === ADDRESS_MERGE_TYPE.AFTER

  useEffect(() => {
    form.setFieldsValue({ addressType: ADDRESS_MERGE_TYPE.AFTER })
  }, [form])

  const handleAddClick = async () => {
    try {
      await form.validateFields()

      const values = form.getFieldsValue()

      const firstAddressType = existingList?.length > 0 ? existingList[0]?.addressType : null
      if (firstAddressType != null && values.addressType !== firstAddressType) {
        const addressTypeLabel = t(`common:addressMergeType.${firstAddressType}`)
        form.setFields([
          { name: 'addressType', errors: [t('recruitmentPosting:message.addressTypeMustMatch', { addressTypeLabel })] }
        ])
        return
      }

      const newItem = {
        addressType: values.addressType,
        cityId: values.cityId,
        cityName: values.cityName,
        districtId: isMerged ? undefined : values.districtId,
        districtName: isMerged ? undefined : values.districtName,
        wardId: values.wardId,
        wardName: values.wardName,
        addressDetail: values.addressDetail,
        quantity: values.quantity
      }

      onAdd(newItem)

      // Reset form (giữ lại addressType để tiện nhập tiếp)
      form.resetFields()
      form.setFieldValue('addressType', values.addressType)
    } catch (error) {
      console.error('Validation Add Location Failed:', error)
    }
  }

  return (
    <Card>
      {/* Khởi tạo Form riêng biệt */}
      <Form form={form} layout="vertical" component={false}>
        {/* --- HIDDEN FIELDS: Để lưu tên (Label) từ Select --- */}
        <Form.Item name="cityName" hidden>
          <Input />
        </Form.Item>
        <Form.Item name="districtName" hidden>
          <Input />
        </Form.Item>
        <Form.Item name="wardName" hidden>
          <Input />
        </Form.Item>

        <Row gutter={[24, 16]}>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.addressType')} name="addressType" rules={[{ required: true }]}>
              <Select
                placeholder={t('recruitmentPosting:placeholder.select')}
                options={Object.values(ADDRESS_MERGE_TYPE).map(key => ({
                  label: t(`common:addressMergeType.${key}`),
                  value: key
                }))}
                onChange={() => {
                  form.setFieldsValue({
                    districtId: undefined,
                    districtName: undefined,
                    wardId: undefined,
                    wardName: undefined
                  })
                }}
              />
            </Form.Item>
          </Col>

          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.province')} name="cityId" rules={[{ required: true }]}>
              <Select
                url={PROVINCE_API.LIST}
                placeholder={t('recruitmentPosting:placeholder.province')}
                queryParams={{ type: addressType }}
                mapFunction={item => ({ label: item.name, value: item.id })}
                onChange={(val, opt) => {
                  // Lưu tên Tỉnh vào hidden field + reset huyện/xã
                  form.setFieldsValue({
                    cityName: opt?.label,
                    districtId: undefined,
                    districtName: undefined,
                    wardId: undefined,
                    wardName: undefined
                  })
                }}
              />
            </Form.Item>
          </Col>

          {!isMerged && (
            <Col md={8} xs={24} sm={12}>
              <Form.Item label={t('recruitmentPosting:form.district')} name="districtId" rules={[{ required: true }]}>
                <Select
                  disabled={!cityId}
                  placeholder={t('recruitmentPosting:placeholder.district')}
                  url={DISTRICT_API.LIST}
                  queryParams={{ provinceId: cityId, type: addressType }}
                  mapFunction={item => ({ label: item.name, value: item.id })}
                  onChange={(val, opt) => {
                    // Lưu tên Huyện vào hidden field + reset xã
                    form.setFieldsValue({
                      districtName: opt?.label,
                      wardId: undefined,
                      wardName: undefined
                    })
                  }}
                />
              </Form.Item>
            </Col>
          )}

          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.commune')} name="wardId" rules={[{ required: true }]}>
              <Select
                disabled={isMerged ? !cityId : !districtId}
                placeholder={t('recruitmentPosting:placeholder.commune')}
                url={COMMUNE_API.LIST}
                queryParams={
                  isMerged
                    ? { provinceId: cityId, type: addressType }
                    : { provinceId: cityId, districtId, type: addressType }
                }
                mapFunction={item => ({ label: item.name, value: item.id })}
                onChange={(val, opt) => {
                  // Lưu tên Xã vào hidden field
                  form.setFieldsValue({ wardName: opt?.label })
                }}
              />
            </Form.Item>
          </Col>

          <Col md={8} xs={24} sm={12}>
            <Form.Item
              label={t('recruitmentPosting:form.addressDetail')}
              name="addressDetail"
              rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
            >
              <Input placeholder={t('recruitmentPosting:placeholder.addressDetail')} />
            </Form.Item>
          </Col>

          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.quantity')} name="quantity" rules={[{ required: true }]}>
              <InputNumber
                style={{ width: '100%' }}
                placeholder={t('recruitmentPosting:placeholder.quantity')}
                min={1}
                max={2000000000}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Button type="primary" icon={<Plus size={16} />} onClick={handleAddClick} block>
              {t('common:action.addToList')}
            </Button>
          </Col>
        </Row>
      </Form>
    </Card>
  )
}

export default AddLocationSection
