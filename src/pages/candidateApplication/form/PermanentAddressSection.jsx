import { Card, Col, Form, Input, Row } from 'antd'
import React from 'react'
import Select from '../../../components/form/Select'
import { COMMUNE_API } from '../../../services/communeService'
import { DISTRICT_API } from '../../../services/districtService'
import { PROVINCE_API } from '../../../services/provinceService'
import { ADDRESS_MERGE_TYPE } from '../../../utils/constants'

const { TextArea } = Input

const PermanentAddressSection = ({
  form,
  isView,
  legalProvinceId,
  legalDistrictId,
  legalCommuneMerge,
  isLegalMerged,
  t
}) => (
  <Card title={t('collaborator:form.section.permanentAddress')}>
    <Row gutter={[24, 16]}>
      {!isView && (
        <Col xs={24} md={8}>
          <Form.Item
            label={t('collaborator:form.field.addressMergeType')}
            name="legalCommuneMerge"
            rules={[{ required: true }]}
          >
            <Select
              disabled={isView}
              placeholder={t('collaborator:form.field.addressMergeType')}
              options={Object.values(ADDRESS_MERGE_TYPE).map(key => ({
                label: t(`common:addressMergeType.${key}`),
                value: key
              }))}
              onChange={value => {
                if (value === ADDRESS_MERGE_TYPE.AFTER) {
                  form.setFieldsValue({ legalDistrictId: undefined })
                }
              }}
            />
          </Form.Item>
        </Col>
      )}
      <Col xs={24} md={8}>
        <Form.Item label={t('collaborator:form.field.province')} name="legalProvinceId" rules={[{ required: true }]}>
          <Select
            disabled={isView}
            queryParams={{ type: legalCommuneMerge }}
            placeholder={t('collaborator:form.field.province')}
            url={PROVINCE_API.LIST}
            mapFunction={province => ({ label: province.name, value: province.id })}
            onChange={() => {
              form.setFieldsValue({ legalDistrictId: undefined, legalCommuneId: undefined })
            }}
          />
        </Form.Item>
      </Col>
      {!isLegalMerged && (
        <Col xs={24} md={8}>
          <Form.Item label={t('collaborator:form.field.district')} name="legalDistrictId" rules={[{ required: true }]}>
            <Select
              disabled={isView || !legalProvinceId}
              placeholder={t('collaborator:form.field.district')}
              url={DISTRICT_API.LIST}
              mapFunction={district => ({ label: district.name, value: district.id })}
              queryParams={{ provinceId: legalProvinceId, type: legalCommuneMerge }}
              onChange={() => form.setFieldsValue({ legalCommuneId: undefined })}
            />
          </Form.Item>
        </Col>
      )}
      <Col xs={24} md={8}>
        <Form.Item label={t('collaborator:form.field.commune')} name="legalCommuneId" rules={[{ required: true }]}>
          <Select
            disabled={isView || (!isLegalMerged && !legalDistrictId) || (isLegalMerged && !legalProvinceId)}
            placeholder={t('collaborator:form.field.commune')}
            url={COMMUNE_API.LIST}
            mapFunction={commune => ({ label: commune.name, value: commune.id })}
            queryParams={
              isLegalMerged
                ? { provinceId: legalProvinceId, type: legalCommuneMerge }
                : {
                    provinceId: legalProvinceId,
                    districtId: legalDistrictId,
                    type: legalCommuneMerge
                  }
            }
          />
        </Form.Item>
      </Col>
      <Col xs={24} md={8}>
        <Form.Item
          label={t('collaborator:form.field.detailedAddress')}
          name="legalAddress"
          rules={[{ required: true }]}
        >
          <TextArea
            disabled={isView}
            placeholder={t('collaborator:form.field.detailedAddress')}
            autoSize={{ minRows: 3 }}
          />
        </Form.Item>
      </Col>
    </Row>
  </Card>
)

export default PermanentAddressSection
