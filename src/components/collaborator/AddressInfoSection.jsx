import { Card, Form, Input, Row, Col } from 'antd'
import { useTranslation } from 'react-i18next'
import { ADDRESS_MERGE_TYPE } from '../../utils/constants'
import Select from '../../components/form/Select'
import { PROVINCE_API } from '../../services/provinceService'
import { DISTRICT_API } from '../../services/districtService'
import communeService, { COMMUNE_API } from '../../services/communeService'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

const { TextArea } = Input

const AddressInfoSection = props => {
  const { isView, isBusiness = true } = props
  const { t } = useTranslation()
  const form = Form.useFormInstance()

  // Watch values for legal address
  const legalProvinceId = Form.useWatch('legalProvinceId', form)
  const legalDistrictId = Form.useWatch('legalDistrictId', form)
  const legalCommuneId = Form.useWatch('legalCommuneId', form)
  const legalCommuneMerge = Form.useWatch('legalCommuneMerge', form)
  const isLegalMerged = legalCommuneMerge === ADDRESS_MERGE_TYPE.AFTER

  // Watch values for temporary address
  const temporaryProvinceId = Form.useWatch('temporaryProvinceId', form)
  const currentDistrictId = Form.useWatch('currentDistrictId', form)
  const currentCommuneId = Form.useWatch('currentCommuneId', form)
  const currentCommuneMerge = Form.useWatch('currentCommuneMerge', form)
  const isCurrentMerged = currentCommuneMerge === ADDRESS_MERGE_TYPE.AFTER

  // Watch address values for view mode
  const addressFull = Form.useWatch('addressFull', form)
  const address = Form.useWatch('address', form)
  const currentAddressFull = Form.useWatch('currentAddressFull', form)
  const currentAddress = Form.useWatch('currentAddress', form)

  // Fetch commune details to get provinceId and districtId when communeId is set
  const { data: legalCommuneData } = useQuery({
    queryKey: ['commune', legalCommuneId],
    queryFn: () => communeService.getCommuneById(legalCommuneId),
    enabled: !!legalCommuneId && !legalProvinceId,
    refetchOnWindowFocus: false
  })

  const { data: currentCommuneData } = useQuery({
    queryKey: ['commune', currentCommuneId],
    queryFn: () => communeService.getCommuneById(currentCommuneId),
    enabled: !!currentCommuneId && !temporaryProvinceId,
    refetchOnWindowFocus: false
  })

  // Set provinceId and districtId from commune data
  useEffect(() => {
    if (legalCommuneData?.data && !legalProvinceId) {
      const commune = legalCommuneData.data
      if (commune.district?.province?.id) {
        form.setFieldsValue({
          legalProvinceId: commune.district.province.id,
          legalDistrictId: commune.district?.id
        })
      }
    }
  }, [legalCommuneData, legalProvinceId, form])

  useEffect(() => {
    if (currentCommuneData?.data && !temporaryProvinceId) {
      const commune = currentCommuneData.data
      if (commune.district?.province?.id) {
        form.setFieldsValue({
          temporaryProvinceId: commune.district.province.id,
          currentDistrictId: commune.district?.id
        })
      }
    }
  }, [currentCommuneData, temporaryProvinceId, form])

  return (
    <Card title={t('collaborator:form.section.addressInfo')}>
      <Row gutter={[24, 16]}>
        {/* Địa chỉ trụ sở - Left Column */}
        <Col xs={24} md={12}>
          <Card
            type="inner"
            title={t(
              isBusiness ? 'collaborator:form.section.legalAddress' : 'collaborator:form.section.permanentAddress'
            )}
            style={{ marginBottom: 16 }}
          >
            <Row gutter={[24, 16]}>
              {!isView && (
                <Col xs={24}>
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
                      onChange={() => {
                        form.setFieldsValue({
                          legalProvinceId: undefined,
                          legalDistrictId: undefined,
                          legalCommuneId: undefined
                        })
                      }}
                    />
                  </Form.Item>
                </Col>
              )}

              <Col xs={24}>
                <Form.Item
                  label={t('collaborator:form.field.province')}
                  name="legalProvinceId"
                  rules={[{ required: true }]}
                >
                  <Select
                    disabled={isView}
                    queryParams={{ type: legalCommuneMerge }}
                    placeholder={t('collaborator:form.field.province')}
                    url={PROVINCE_API.LIST}
                    mapFunction={province => ({
                      label: province.name,
                      value: province.id
                    })}
                    onChange={() => {
                      form.setFieldsValue({
                        legalDistrictId: undefined,
                        legalCommuneId: undefined
                      })
                    }}
                  />
                </Form.Item>
              </Col>

              {!isLegalMerged && (
                <Col xs={24}>
                  <Form.Item
                    label={t('collaborator:form.field.district')}
                    name="legalDistrictId"
                    rules={[{ required: true }]}
                  >
                    <Select
                      disabled={isView || !legalProvinceId}
                      placeholder={t('collaborator:form.field.district')}
                      url={DISTRICT_API.LIST}
                      mapFunction={district => ({
                        label: district.name,
                        value: district.id
                      })}
                      queryParams={{ provinceId: legalProvinceId, type: legalCommuneMerge }}
                      onChange={() => {
                        form.setFieldsValue({ legalCommuneId: undefined })
                      }}
                    />
                  </Form.Item>
                </Col>
              )}

              <Col xs={24}>
                <Form.Item
                  label={t('collaborator:form.field.commune')}
                  name="legalCommuneId"
                  rules={[{ required: true }]}
                >
                  <Select
                    disabled={isView || (!isLegalMerged && !legalDistrictId) || (isLegalMerged && !legalProvinceId)}
                    placeholder={t('collaborator:form.field.commune')}
                    url={COMMUNE_API.LIST}
                    mapFunction={commune => ({
                      label: commune.name,
                      value: commune.id
                    })}
                    queryParams={
                      isLegalMerged
                        ? { provinceId: legalProvinceId, type: legalCommuneMerge }
                        : { provinceId: legalProvinceId, districtId: legalDistrictId, type: legalCommuneMerge }
                    }
                  />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item
                  label={t('collaborator:form.field.detailedAddress')}
                  name="legalAddress"
                  rules={[{ required: true }]}
                >
                  {isView ? (
                    <TextArea
                      disabled={true}
                      placeholder={t('collaborator:form.field.detailedAddress')}
                      autoSize={{ minRows: 3 }}
                      value={addressFull || address}
                    />
                  ) : (
                    <TextArea
                      disabled={isView}
                      placeholder={t('collaborator:form.field.detailedAddress')}
                      autoSize={{ minRows: 3 }}
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Địa chỉ liên hệ - Right Column */}
        <Col xs={24} md={12}>
          <Card
            type="inner"
            title={t(
              isBusiness ? 'collaborator:form.section.currentAddress' : 'collaborator:form.section.temporaryAddress'
            )}
            style={{ marginBottom: 16 }}
          >
            <Row gutter={[24, 16]}>
              {!isView && (
                <Col xs={24}>
                  <Form.Item
                    label={t('collaborator:form.field.addressMergeType')}
                    name="currentCommuneMerge"
                    rules={[{ required: true }]}
                  >
                    <Select
                      disabled={isView}
                      placeholder={t('collaborator:form.field.addressMergeType')}
                      options={Object.values(ADDRESS_MERGE_TYPE).map(key => ({
                        label: t(`common:addressMergeType.${key}`),
                        value: key
                      }))}
                      onChange={() => {
                        form.setFieldsValue({
                          temporaryProvinceId: undefined,
                          currentDistrictId: undefined,
                          currentCommuneId: undefined
                        })
                      }}
                    />
                  </Form.Item>
                </Col>
              )}

              <Col xs={24}>
                <Form.Item
                  label={t('collaborator:form.field.province')}
                  name="temporaryProvinceId"
                  rules={[{ required: true }]}
                >
                  <Select
                    disabled={isView}
                    queryParams={{ type: currentCommuneMerge }}
                    placeholder={t('collaborator:form.field.province')}
                    url={PROVINCE_API.LIST}
                    mapFunction={province => ({
                      label: province.name,
                      value: province.id
                    })}
                    onChange={() => {
                      form.setFieldsValue({
                        currentDistrictId: undefined,
                        currentCommuneId: undefined
                      })
                    }}
                  />
                </Form.Item>
              </Col>

              {!isCurrentMerged && (
                <Col xs={24}>
                  <Form.Item
                    label={t('collaborator:form.field.district')}
                    name="currentDistrictId"
                    rules={[{ required: true }]}
                  >
                    <Select
                      disabled={isView || !temporaryProvinceId}
                      placeholder={t('collaborator:form.field.district')}
                      url={DISTRICT_API.LIST}
                      mapFunction={district => ({
                        label: district.name,
                        value: district.id
                      })}
                      queryParams={{ provinceId: temporaryProvinceId, type: currentCommuneMerge }}
                      onChange={() => {
                        form.setFieldsValue({ currentCommuneId: undefined })
                      }}
                    />
                  </Form.Item>
                </Col>
              )}

              <Col xs={24}>
                <Form.Item
                  label={t('collaborator:form.field.commune')}
                  name="currentCommuneId"
                  rules={[{ required: true }]}
                >
                  <Select
                    disabled={
                      isView || (!isCurrentMerged && !currentDistrictId) || (isCurrentMerged && !temporaryProvinceId)
                    }
                    placeholder={t('collaborator:form.field.commune')}
                    url={COMMUNE_API.LIST}
                    mapFunction={commune => ({
                      label: commune.name,
                      value: commune.id
                    })}
                    queryParams={
                      isCurrentMerged
                        ? { provinceId: temporaryProvinceId, type: currentCommuneMerge }
                        : { provinceId: temporaryProvinceId, districtId: currentDistrictId, type: currentCommuneMerge }
                    }
                  />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item
                  label={t('collaborator:form.field.detailedAddress')}
                  name="currentAddress"
                  rules={[{ required: true }]}
                >
                  {isView ? (
                    <TextArea
                      disabled={true}
                      placeholder={t('collaborator:form.field.detailedAddress')}
                      autoSize={{ minRows: 3 }}
                      value={currentAddressFull || currentAddress}
                    />
                  ) : (
                    <TextArea
                      disabled={isView}
                      placeholder={t('collaborator:form.field.detailedAddress')}
                      autoSize={{ minRows: 3 }}
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </Card>
  )
}

export default AddressInfoSection
