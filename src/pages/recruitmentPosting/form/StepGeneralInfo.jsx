import React from 'react'
import { Card, Col, Form, Input, Row, Switch } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import Select from '../../../components/form/Select'
import InputNumber from '../../../components/form/InputNumber'
import { CATEGORY_API } from '../../../services/categoryService'
import { LEVEL_API } from '../../../services/levelService'
import { POSITION_API } from '../../../services/positionService'
import { PARTNER_API } from '../../../services/partnerService'
import { JOB_TYPE, RECRUITMENT_POSTING_STATUS, DATETIME_FORMATS } from '../../../utils/constants'
import { WORKING_TYPE_API } from '../../../services/workingTypeService'
import ActionHistoryTable from '../../../components/table/ActionHistoryTable'
import ResultInfo from './ResultInfo'
import DatePicker from '../../../components/form/DatePicker'
const { TextArea } = Input

const StepGeneralInfo = ({ isView, isEdit, isPublic, form, data }) => {
  const { t } = useTranslation()

  const statusValue = Form.useWatch('status', form)

  const defaultStatus = isPublic ? RECRUITMENT_POSTING_STATUS.PUBLISHED : RECRUITMENT_POSTING_STATUS.DRAFT

  const transformToBoolean = value => ({ checked: value === 1 })

  const transformToNumber = value => (value ? 1 : 0)

  return (
    <>
      <Card>
        <Row gutter={[24, 16]}>
          {(isEdit || isView) && (
            <Col md={8} xs={24} sm={12}>
              <Form.Item label={t('recruitmentPosting:form.code')} name="code" rules={[{ required: true, max: 255 }]}>
                <Input disabled={isView || isEdit} placeholder={t('recruitmentPosting:placeholder.code')} />
              </Form.Item>
            </Col>
          )}
          <Col md={8} xs={24} sm={12}>
            <Form.Item
              label={t('recruitmentPosting:form.codeJob')}
              name="jobCode"
              rules={[{ required: true, max: 255 }]}
            >
              <Input disabled={isView || isPublic} placeholder={t('recruitmentPosting:placeholder.code')} />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item
              label={t('recruitmentPosting:form.title')}
              name="title"
              rules={[{ required: true, max: 255 }]}
              getValueFromEvent={e => e.target.value.toUpperCase()}
            >
              <Input disabled={isView} placeholder={t('recruitmentPosting:placeholder.title')} />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.partner')} name="partnerId" rules={[{ required: true }]}>
              <Select
                url={PARTNER_API.LIST}
                queryParams={{ status: 1 }}
                disabled={isView || isPublic}
                placeholder={t('recruitmentPosting:placeholder.partner')}
                mapFunction={item => ({
                  label: `${item.name} - ${item.code}`,
                  value: item.id
                })}
                filterName="name"
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.jobType')} name="workType" rules={[{ required: true }]}>
              <Select
                placeholder={t('recruitmentPosting:placeholder.jobType')}
                disabled={isView || isPublic}
                options={Object.values(JOB_TYPE).map(key => ({
                  label: t(`recruitmentPosting:options.${key}`),
                  value: key
                }))}
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.category')} name="categoryId" rules={[{ required: true }]}>
              <Select
                url={CATEGORY_API.LIST}
                queryParams={{ status: 1 }}
                placeholder={t('recruitmentPosting:placeholder.category')}
                disabled={isView || isPublic}
                filterName="name"
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.position')} name="positionId" rules={[{ required: true }]}>
              <Select
                url={POSITION_API.LIST}
                queryParams={{ status: 1 }}
                placeholder={t('recruitmentPosting:placeholder.position')}
                disabled={isView || isPublic}
                filterName="name"
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.level')} name="levelIds">
              <Select
                url={LEVEL_API.LIST}
                queryParams={{ status: 1 }}
                placeholder={t('recruitmentPosting:placeholder.level')}
                mode="multiple"
                disabled={isView}
                filterName="name"
              />
            </Form.Item>
          </Col>

          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.salaryMin')} name="salaryMin">
              <InputNumber
                placeholder={t('recruitmentPosting:placeholder.salaryMin')}
                style={{ width: '100%' }}
                min={0}
                max={2000000000}
                disabled={isView}
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.salaryMax')} name="salaryMax">
              <InputNumber
                placeholder={t('recruitmentPosting:placeholder.salaryMax')}
                style={{ width: '100%' }}
                min={0}
                max={2000000000}
                disabled={isView}
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item
              label={t('recruitmentPosting:form.warrantyPeriod')}
              name="warrantyPeriod"
              rules={[{ required: true }]}
            >
              <InputNumber
                placeholder={t('recruitmentPosting:placeholder.warrantyPeriod')}
                style={{ width: '100%' }}
                max={365}
                disabled={isView || isPublic}
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.workForm')} name="workingTypeId">
              <Select
                url={WORKING_TYPE_API.LIST}
                queryParams={{ status: 1 }}
                placeholder={t('recruitmentPosting:placeholder.workForm')}
                disabled={isView}
                mapFunction={item => ({
                  label: `${item.workingTypeName} - ${item.workingTypeCode}`,
                  value: item.id
                })}
                filterName="workingTypeName"
              />
            </Form.Item>
          </Col>
          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.workingTime')} name="workingTime" rules={[{ max: 255 }]}>
              <Input disabled={isView} placeholder={t('recruitmentPosting:placeholder.workingTime')} />
            </Form.Item>
          </Col>

          <Col md={8} xs={24} sm={12}>
            <Form.Item
              label={t('recruitmentPosting:form.status')}
              name="status"
              rules={[{ required: true }]}
              initialValue={!isEdit && !isView ? defaultStatus : undefined}
            >
              <Select
                disabled={isView || isPublic}
                placeholder={t('recruitmentPosting:placeholder.status')}
                options={(isView
                  ? Object.keys(RECRUITMENT_POSTING_STATUS)
                  : [
                      RECRUITMENT_POSTING_STATUS.DRAFT,
                      RECRUITMENT_POSTING_STATUS.PUBLISHED,
                      RECRUITMENT_POSTING_STATUS.SCHEDULED
                    ]
                ).map(key => ({
                  label: isPublic ? t(`recruitmentPosting:status.IN_PROGRESS`) : t(`recruitmentPosting:status.${key}`),
                  value: key
                }))}
              />
            </Form.Item>
          </Col>

          {statusValue === RECRUITMENT_POSTING_STATUS.SCHEDULED && (
            <Col md={8} xs={24} sm={12}>
              <Form.Item
                label={t('recruitmentPosting:form.publishedDate')}
                name="publishedDate"
                rules={[
                  { required: true },
                  {
                    validator: (_, value) => {
                      if (value && value.isBefore(dayjs(), 'day')) {
                        return Promise.reject(t('recruitmentPosting:error.publishDatePast'))
                      }
                      return Promise.resolve()
                    }
                  }
                ]}
              >
                <DatePicker
                  placeholder={t('recruitmentPosting:placeholder.selectDate')}
                  format={DATETIME_FORMATS.TIME_DATE_HH_MM_DMY}
                  showTime={{ format: DATETIME_FORMATS.TIME_HM }}
                  style={{ width: '100%' }}
                  disabled={isView}
                />
              </Form.Item>
            </Col>
          )}

          <Col md={8} xs={24} sm={12}>
            <Form.Item
              label={t('recruitmentPosting:form.expiryAt')}
              name="expiryAt"
              dependencies={['status', 'publishedDate']}
              rules={[
                { required: true },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value) return Promise.resolve()

                    const status = getFieldValue('status')
                    const publishedDate = getFieldValue('publishedDate')

                    if (status === RECRUITMENT_POSTING_STATUS.SCHEDULED) {
                      if (publishedDate) {
                        if (!value.isAfter(publishedDate)) {
                          return Promise.reject(
                            new Error(t('recruitmentPosting:error.expiryDateMustBeAfterPublishDate'))
                          )
                        }
                      }
                    } else {
                      if (value.isBefore(dayjs(), 'day')) {
                        return Promise.reject(new Error(t('recruitmentPosting:error.expiryDateMustBeAfterCurrentDate')))
                      }
                    }
                    return Promise.resolve()
                  }
                })
              ]}
            >
              <DatePicker
                placeholder={t('recruitmentPosting:placeholder.selectDate')}
                style={{ width: '100%' }}
                disabled={isView}
              />
            </Form.Item>
          </Col>

          <Col md={8} xs={24} sm={12}>
            <Form.Item label={t('recruitmentPosting:form.note')} name="note">
              <TextArea placeholder={t('recruitmentPosting:placeholder.note')} rows={3} disabled={isView} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Row gutter={[24, 24]}>
              <Col md={6} xs={24} sm={12}>
                <Form.Item
                  label={t('recruitmentPosting:form.isUrgent')}
                  name="isUrgent"
                  getValueProps={transformToBoolean}
                  normalize={transformToNumber}
                  initialValue={0}
                >
                  <Switch disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={6} xs={24} sm={12}>
                <Form.Item
                  label={t('recruitmentPosting:form.isHot')}
                  name="isHot"
                  getValueProps={transformToBoolean}
                  normalize={transformToNumber}
                  initialValue={0}
                >
                  <Switch disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={6} xs={24} sm={12}>
                <Form.Item
                  label={t('recruitmentPosting:form.reqHeightWeight')}
                  name="isHeightWeight"
                  getValueProps={transformToBoolean}
                  normalize={transformToNumber}
                  initialValue={0}
                >
                  <Switch disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={6} xs={24} sm={12}>
                <Form.Item
                  label={t('recruitmentPosting:form.reqPhotos')}
                  name="isAvatar"
                  getValueProps={transformToBoolean}
                  normalize={transformToNumber}
                  initialValue={0}
                >
                  <Switch disabled={isView} />
                </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      {isView && (
        <>
          <ResultInfo data={data} />
          <ActionHistoryTable title={t('recruitmentPosting:form.section.history')} dataTable={data?.histories || []} />
        </>
      )}
    </>
  )
}

export default StepGeneralInfo
