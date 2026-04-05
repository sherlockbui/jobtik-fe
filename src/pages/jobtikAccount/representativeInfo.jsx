import { Card, Form, Input, Row, Col } from 'antd'
import { useTranslation } from 'react-i18next'
import { ADDRESS_MERGE_TYPE, BASE_GENDER, DOCUMENT_TYPE, PHONE_NUMBER_REGEX } from '../../utils/constants'
import Select from '../../components/form/Select'
import DatePicker from '../../components/form/DatePicker'
import { PROVINCE_API } from '../../services/provinceService'
import { DISTRICT_API } from '../../services/districtService'
import { COMMUNE_API } from '../../services/communeService'
const { TextArea } = Input
const RepresentativeInfo = props => {
  const { isView } = props
  const { t } = useTranslation()
  const form = Form.useFormInstance()
  const provinceId = Form.useWatch('representativeProvinceId', form)
  const districtId = Form.useWatch('representativeDistrictId', form)
  const addressMergeType = Form.useWatch('addressMergeType', form)
  const isMerged = addressMergeType === ADDRESS_MERGE_TYPE.BEFORE || addressMergeType === ADDRESS_MERGE_TYPE.AFTER
  return (
    <Card title={t('jobtikAccount:form.representativeInfo')}>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativeFullName')}
            name="representativeFullName"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.representativeFullName')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativePosition')}
            name="representativePosition"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.representativePosition')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativeDocumentType')}
            name="representativeDocumentType"
            rules={[{ required: true }]}
            initialValue={DOCUMENT_TYPE.IDENTITY}
          >
            <Select
              disabled={isView}
              placeholder={t('jobtikAccount:placeholder.representativeDocumentType')}
              options={Object.values(DOCUMENT_TYPE).map(key => ({
                label: t(`common:documentType.${key}`),
                value: key
              }))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativeIdentityNumber')}
            name="representativeIdentityNumber"
            rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.representativeIdentityNumber')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativeBirthday')}
            name="representativeBirthday"
            rules={[{ required: true }]}
          >
            <DatePicker disabled={isView} placeholder={t('jobtikAccount:placeholder.representativeBirthday')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativeGender')}
            name="representativeGender"
            rules={[{ required: true }]}
            initialValue={0}
          >
            <Select
              disabled={isView}
              placeholder={t('jobtikAccount:placeholder.representativeGender')}
              options={BASE_GENDER.map((key, index) => ({
                label: t(key),
                value: index
              }))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativePhoneNumber')}
            name="representativePhoneNumber"
            rules={[
              { max: 255 },
              { whitespace: true },
              { pattern: PHONE_NUMBER_REGEX, message: t('user:rule.phonePattern') }
            ]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.representativePhoneNumber')} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={t('jobtikAccount:label.representativeEmail')}
            name="representativeEmail"
            rules={[{ type: 'email' }, { max: 255 }, { whitespace: true }]}
          >
            <Input disabled={isView} placeholder={t('jobtikAccount:placeholder.representativeEmail')} />
          </Form.Item>
        </Col>
        {!isView && (
          <>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label={t('jobtikAccount:label.addressMergeType')}
                name="addressMergeType"
                rules={[{ required: true }]}
              >
                <Select
                  disabled={isView}
                  placeholder={t('jobtikAccount:placeholder.addressMergeType')}
                  options={Object.values(ADDRESS_MERGE_TYPE).map(key => ({
                    label: t(`common:addressMergeType.${key}`),
                    value: key
                  }))}
                  onChange={() => {
                    if (isMerged) {
                      form.setFieldsValue({ representativeDistrictId: undefined })
                    }
                  }}
                />
              </Form.Item>
            </Col>
          </>
        )}

        {isView ? (
          <Col xs={24} sm={12} md={8}>
            <Form.Item label={t('jobtikAccount:label.representativeAddressFull')} name="representativeAddressFull">
              <Input disabled placeholder={t('jobtikAccount:placeholder.representativeAddressFull')} />
            </Form.Item>
          </Col>
        ) : (
          <>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label={t('jobtikAccount:label.representativeProvince')}
                name="representativeProvinceId"
                rules={[{ required: true }]}
              >
                <Select
                  placeholder={t('jobtikAccount:placeholder.representativeProvince')}
                  url={PROVINCE_API.LIST}
                  mapFunction={province => ({
                    label: province.name,
                    value: province.id
                  })}
                  queryParams={{ type: addressMergeType }}
                  onChange={() => {
                    form.setFieldsValue({
                      representativeDistrictId: undefined,
                      representativeCommuneId: undefined
                    })
                  }}
                />
              </Form.Item>
            </Col>

            {!isMerged && (
              <Col xs={24} sm={12} md={8}>
                <Form.Item
                  label={t('jobtikAccount:label.representativeDistrict')}
                  name="representativeDistrictId"
                  rules={[{ required: true }]}
                >
                  <Select
                    disabled={!provinceId}
                    placeholder={t('jobtikAccount:placeholder.representativeDistrict')}
                    url={DISTRICT_API.LIST}
                    mapFunction={district => ({
                      label: district.name,
                      value: district.id
                    })}
                    queryParams={{ provinceId, type: addressMergeType }}
                    onChange={() => {
                      form.setFieldsValue({ representativeCommuneId: undefined })
                    }}
                  />
                </Form.Item>
              </Col>
            )}

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label={t('jobtikAccount:label.representativeCommune')}
                name="representativeCommuneId"
                rules={[{ required: true }]}
              >
                <Select
                  disabled={(!isMerged && !districtId) || (isMerged && !provinceId)}
                  placeholder={t('jobtikAccount:placeholder.representativeCommune')}
                  url={COMMUNE_API.LIST}
                  mapFunction={commune => ({
                    label: commune.name,
                    value: commune.id
                  })}
                  queryParams={
                    isMerged
                      ? { provinceId, type: addressMergeType }
                      : { provinceId, districtId, type: addressMergeType }
                  }
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label={t('collaborator:label.representativeAddress')}
                name="representativeAddress"
                rules={[{ required: true }]}
              >
                <TextArea placeholder={t('jobtikAccount:placeholder.representativeAddress')} />
              </Form.Item>
            </Col>
          </>
        )}
      </Row>
    </Card>
  )
}
export default RepresentativeInfo
