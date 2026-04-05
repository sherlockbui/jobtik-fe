import { Button, Checkbox, Col, Form, Input, Space, Radio, Row, Table, Card } from 'antd'
import React, { useCallback, useMemo, useEffect } from 'react'
import { DATETIME_FORMATS, SEARCH_TYPE } from '../../utils/constants'
import Icon from '../Icon'
import Select from '../form/Select'
import { parseObjectToNumbersSafe, useWindowSize } from '../../utils'
import { useLocation } from 'react-router-dom'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import DatePickerCustom from '../form/DatePicker'
import { formatDateOnly } from '../../utils/timezone'
import InputNumber from '../form/InputNumber'

const TableCustom = React.memo(props => {
  const {
    setDataFilter,
    dataTable,
    noPage,
    searchHeaders,
    onFinish,
    dataFilter,
    extra,
    title,
    columns,
    loading,
    isCommonRowSelect,
    setSelectedRowKeys,
    selectedRowKeys,
    summary,
    noIndex = false,
    noCard = false,
    isAuditTrail,
    offsetWindowHeight = 390,
    getCheckboxProps
  } = props

  useEffect(() => {
    formSearch.setFieldsValue({ ...parseObjectToNumbersSafe(dataFilter) })
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [formSearch] = Form.useForm()
  const location = useLocation()

  const windowHeight = useWindowSize()[1]
  const { t } = useTranslation()
  const onChangeTable = useCallback(
    sorter => {
      if (!sorter || sorter.column === undefined || !setDataFilter) return
      const orderType = sorter.order === 'ascend' ? 'ASC' : 'DESC'
      setDataFilter({ sortBy: sorter.column.dataIndex, sortType: orderType })
    },
    [setDataFilter]
  )
  const modifiedColumns = useMemo(
    () => [
      ...(noIndex
        ? []
        : [
            {
              title: 'STT',
              dataIndex: 'index',
              width: 20,
              render: (_, __, index) => {
                const page = dataTable?.page || 1
                const perPage = dataTable?.perPage || 0
                return (page - 1) * perPage + index + 1
              }
            }
          ]),
      ...columns,
      ...(isAuditTrail
        ? [
            { title: t('common:table.createdBy'), dataIndex: 'createdBy' },
            {
              title: t('common:table.createdAt'),
              dataIndex: 'createdAt',
              render: (_, record) => formatDateOnly(record.createdAt)
            },
            { title: t('common:table.updatedBy'), dataIndex: 'updatedBy' },
            {
              title: t('common:table.updatedAt'),
              dataIndex: 'updatedAt',
              render: (_, record) => formatDateOnly(record.updatedAt)
            }
          ]
        : [])
    ],
    [columns, dataTable, isAuditTrail, t, noIndex]
  )

  const onFinishSearch = form => {
    const newForm = { ...form }
    Object.keys(newForm).forEach(key => {
      if (newForm[key] instanceof dayjs) {
        newForm[key] = newForm[key].format(DATETIME_FORMATS.DATE_ONLY)
      }
    })
    if (onFinish) onFinish(newForm)
    else setDataFilter({ ...dataFilter, ...newForm, perPage: 20, page: 1 })
  }

  const renderInputGroupInput = (ele, part) => {
    const isFrom = part === 'from'
    const label = isFrom ? ele.labelFrom : ele.labelTo
    const inputType = ele.inputType || SEARCH_TYPE.INPUT
    const style = { width: '50%' }
    switch (inputType) {
      case SEARCH_TYPE.INPUT_NUMBER:
        return <InputNumber style={style} placeholder={label} />
      case SEARCH_TYPE.DATE:
        return <DatePickerCustom placeholder={label} format={DATETIME_FORMATS.DEFAULT} style={style} />
      default:
        return <Input style={style} placeholder={label} />
    }
  }

  const renderSearch = (ele, isInline) => {
    let component
    switch (ele.type) {
      case SEARCH_TYPE.DATE:
        component = (
          <DatePickerCustom placeholder={ele.label} format={DATETIME_FORMATS.DEFAULT} style={{ width: 180 }} />
        )
        break
      case SEARCH_TYPE.INPUT_NUMBER:
        component = <InputNumber style={{ width: 180 }} placeholder={ele.label} />
        break
      case SEARCH_TYPE.RADIO:
        component = <Checkbox.Group options={ele.options} />
        break
      case SEARCH_TYPE.SELECT:
        component = (
          <Select
            options={ele.options}
            style={{ width: 180 }}
            placeholder={ele.label}
            notFoundContent={null}
            url={ele.url}
            filterName={ele.filterName}
            mapFunction={ele.mapFunction}
            queryParams={ele.queryParams}
            onChange={value => isInline && ele.name && setDataFilter({ [ele.name]: value })}
            onSelect={ele.onSelect}
            onClear={ele.onSelect}
          />
        )
        break
      case SEARCH_TYPE.SELECT_MULTIPLE:
        component = (
          <Select
            mode="multiple"
            options={ele.options}
            style={{ width: 220 }}
            placeholder={ele.label}
            notFoundContent={null}
            url={ele.url}
            filterName={ele.filterName}
            mapFunction={ele.mapFunction}
            queryParams={ele.queryParams}
            onChange={value => isInline && ele.name && setDataFilter({ [ele.name]: value })}
            onSelect={ele.onSelect}
            onClear={ele.onSelect}
          />
        )
        break
      case SEARCH_TYPE.CHECKBOX:
        component = <Radio.Group options={ele.options} />
        break
      default:
        component = (
          <Input
            placeholder={ele.label}
            style={{ width: 180 }}
            onChange={e => isInline && setDataFilter({ [ele.name]: e.target.value })}
          />
        )
    }
    return component
  }

  const showTotal = (total, range) => t('common:table.showTotal', { range: `${range[0]} - ${range[1]}`, total })

  const onSelect = (record, selected) => {
    let newSelectedRowKeys = [...selectedRowKeys]
    newSelectedRowKeys = selected
      ? [...newSelectedRowKeys, record.id]
      : newSelectedRowKeys.filter(key => key !== record.id)
    setSelectedRowKeys(newSelectedRowKeys)
  }

  const onSelectAll = (selected, _selectedRows, changeRows) => {
    const allKeys = changeRows.map(row => row.id)
    setSelectedRowKeys(
      selected ? [...selectedRowKeys, ...allKeys] : selectedRowKeys.filter(key => !allKeys.includes(key))
    )
  }

  const rowSelection = {
    selectedRowKeys,
    onSelect,
    onSelectAll,
    ...(getCheckboxProps && { getCheckboxProps })
  }

  return (
    <Row>
      <Col span={24}>
        {searchHeaders && (
          <div className={`mb-5 ${noCard ? '' : 'card-search-header'}`}>
            <div className={`${noCard ? '' : 'bg-white p-6 rounded-xs'}`}>
              <Form
                name={dayjs().toISOString()}
                layout="inline"
                form={formSearch}
                onFinish={onFinishSearch}
                autoComplete="off"
                initialValues={{ ...parseObjectToNumbersSafe(location.state?.dataFilter) }}
              >
                {searchHeaders.map(ele => {
                  if (ele.type === SEARCH_TYPE.INPUT_GROUP) {
                    return (
                      <Space.Compact key={`${ele.nameFrom}_${ele.nameTo}`}>
                        <Form.Item
                          name={ele.nameFrom}
                          rules={ele.rulesFrom || []}
                          style={{ marginBottom: 0, marginRight: 0 }}
                        >
                          {renderInputGroupInput(ele, 'from')}
                        </Form.Item>
                        <Form.Item name={ele.nameTo} rules={ele.rulesTo || []}>
                          {renderInputGroupInput(ele, 'to')}
                        </Form.Item>
                      </Space.Compact>
                    )
                  }
                  return (
                    <Form.Item name={ele.name} key={ele.name} rules={ele.rules || []}>
                      {renderSearch(ele)}
                    </Form.Item>
                  )
                })}
                <Space align="start" size="small" wrap>
                  <Button type="primary" htmlType="submit" icon={<Icon name="Search" />}>
                    {t('common:action.search')}
                  </Button>
                  {extra}
                </Space>
              </Form>
            </div>
          </div>
        )}
        {noCard ? (
          <Table
            loading={loading}
            onRow={props.onRow ?? null}
            columns={modifiedColumns}
            dataSource={dataTable?.data || dataTable}
            bordered
            summary={currentData => summary && summary(currentData)}
            rowSelection={isCommonRowSelect ? rowSelection : props.rowSelection}
            scroll={{ x: 'max-content', y: windowHeight - offsetWindowHeight }}
            pagination={
              noPage
                ? false
                : {
                    showTotal,
                    total: dataTable?.total,
                    current: dataTable?.page,
                    pageSize: dataTable?.perPage,
                    showQuickJumper: true,
                    showSizeChanger: false,
                    showLessItems: true,
                    onChange: (page, pageSize) => {
                      if (setDataFilter) {
                        setDataFilter(prevState => ({ ...prevState, page, perPage: pageSize }))
                      }
                    }
                  }
            }
            rowKey={props.rowKey ?? 'id'}
            onChange={sorter => onChangeTable(sorter)}
          />
        ) : (
          <Card className="card-table" title={title}>
            <Table
              loading={loading}
              onRow={props.onRow ?? null}
              columns={modifiedColumns}
              dataSource={dataTable?.data || dataTable}
              bordered
              summary={currentData => summary && summary(currentData)}
              rowSelection={isCommonRowSelect ? rowSelection : props.rowSelection}
              scroll={{ x: 'max-content', y: windowHeight - offsetWindowHeight }}
              pagination={
                noPage
                  ? false
                  : {
                      showTotal,
                      total: dataTable?.total,
                      current: dataTable?.page,
                      pageSize: dataTable?.perPage,
                      showQuickJumper: true,
                      showSizeChanger: false,
                      showLessItems: true,
                      onChange: (page, pageSize) => {
                        if (setDataFilter) {
                          setDataFilter(prevState => ({ ...prevState, page, perPage: pageSize }))
                        }
                      }
                    }
              }
              rowKey={props.rowKey ?? 'id'}
              onChange={sorter => onChangeTable(sorter)}
            />
          </Card>
        )}
      </Col>
    </Row>
  )
})

export default TableCustom
