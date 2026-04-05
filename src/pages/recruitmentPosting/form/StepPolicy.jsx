import React from 'react'
import { App, Checkbox, Form, Table, Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import InputNumber from '../../../components/form/InputNumber'
import { HTTP_STATUS, PROCESS_CONFIG } from '../../../utils/constants'
import recruitmentProcessService from '../../../services/recruitmentProcessService.jsx'

const StepPolicy = ({ isView }) => {
  const { t } = useTranslation()
  const { notification } = App.useApp()
  const form = Form.useFormInstance()
  const watchProcesses = Form.useWatch('processes', form)

  // Fetch Data
  const { data: processList = [] } = useQuery({
    queryKey: ['recruitment-processes'],
    queryFn: async () => {
      const res = await recruitmentProcessService.getPage()

      if (res.status === HTTP_STATUS.OK) {
        const rawList = res.data || []

        const activeItems = rawList.filter(item => item.status === 1)

        const processedData = activeItems.map(item => {
          const config = PROCESS_CONFIG[item.processCode] || {}
          return {
            ...item,
            ...config,
            order: config.order || 999
          }
        })

        return processedData.sort((a, b) => a.order - b.order)
      }
      notification.error({ description: t(res.errors) })

      return []
    },
    onError: error => {
      notification.error({ description: t(error?.response?.data?.message) })
    },
    refetchOnWindowFocus: false
  })

  const dataSource =
    isView && watchProcesses ? processList.filter(p => watchProcesses[p.id]?.enabled === true) : processList

  return (
    <Card>
      <Table
        dataSource={dataSource}
        rowKey="id"
        pagination={false}
        scroll={{ x: 600 }}
        columns={[
          // --- CỘT 1: CHECKBOX ---
          {
            title: '',
            width: 50,
            align: 'center',
            render: (_, record) => (
              <Form.Item
                // Key theo ID: processes[12].enabled
                name={['processes', record.id, 'enabled']}
                valuePropName="checked"
                initialValue={record.required} // Mặc định checked nếu required
                noStyle
              >
                <Checkbox disabled={record.required || isView} />
              </Form.Item>
            )
          },
          // --- CỘT 2: TÊN QUY TRÌNH ---
          {
            title: t('recruitmentPosting:table.processName'),
            dataIndex: 'processName',
            width: 250
          },
          // --- CỘT 3: Giai đoạn ---
          {
            title: t('recruitmentPosting:table.stage'),
            render: (_, record) => t(`recruitmentProcess:stage.${record.stage}`),
            dataIndex: 'processName',
            width: 250
          },
          // --- CỘT 4: HOA HỒNG ---
          {
            title: t('recruitmentPosting:table.commission'),
            width: 200,
            render: (_, record) => {
              // Offboard (FINISH) không nhập tiền
              if (record.noCommission) {
                return <></>
              }

              return (
                <Form.Item
                  noStyle
                  shouldUpdate={(prev, curr) =>
                    prev.processes?.[record.id]?.enabled !== curr.processes?.[record.id]?.enabled
                  }
                >
                  {({ getFieldValue }) => {
                    const enabled = getFieldValue(['processes', record.id, 'enabled'])

                    if (!enabled) {
                      return null
                    }

                    const placeholderText = record.isDataBonus
                      ? t('recruitmentPosting:form.dataBonus')
                      : t('recruitmentPosting:form.commission')

                    return (
                      <Form.Item name={['processes', record.id, 'commission']} noStyle>
                        <InputNumber
                          disabled={isView}
                          placeholder={placeholderText}
                          style={{ width: '100%' }}
                          min={0}
                          max={2000000000}
                        />
                      </Form.Item>
                    )
                  }}
                </Form.Item>
              )
            }
          }
        ]}
      />
    </Card>
  )
}

export default StepPolicy
