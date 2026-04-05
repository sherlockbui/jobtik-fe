import { Select } from 'antd'
import { debounce } from 'lodash'
import { useMemo, useState, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { stringify } from 'querystring'
import axiosClient from '../../services/Api'
import { SLOW_DEBOUNCE } from '../../utils/constants'

const fetcher = url => axiosClient.get(url).then(res => res?.data || [])

const defaultMapFunction = ele => ({
  label: `${ele.code} - ${ele.name}`,
  value: ele.id
})

const findOptionByValue = (options, value) => {
  if (!value || !options?.length) return null
  return options.find(opt => String(opt.value) === String(value)) || null
}

const hasValueInOptions = (options, value) => !!findOptionByValue(options, value)

const SelectCustom = ({
  options,
  url,
  mapFunction,
  queryParams = {},
  filterName = 'name',
  onSearchSelect: onSearchSelectProp,
  defaultOption,
  ...restProps
}) => {
  const [searchValue, setSearchValue] = useState('')
  const [defaultOptionData, setDefaultOptionData] = useState(null)
  const fetchingDefaultRef = useRef(false)

  const currentValue = restProps.value ?? restProps.defaultValue

  const onSearchSelect = useMemo(
    () =>
      debounce(value => {
        setSearchValue(prev => (prev === value ? prev : value))
      }, SLOW_DEBOUNCE),
    []
  )

  const queryStr = stringify({ ...queryParams, [filterName]: searchValue })
  const fullUrl = url ? `${url}?${queryStr}` : null
  const {
    data,
    isLoading: isDataLoading,
    isFetching
  } = useQuery({
    queryKey: ['select', fullUrl],
    queryFn: async () => {
      if (!fullUrl) return []
      return (await fetcher(fullUrl)) || []
    },
    enabled: !!fullUrl,
    retry: 0,
    refetchOnWindowFocus: false,
    staleTime: 0,
    gcTime: 0
  })

  useEffect(() => {
    fetchingDefaultRef.current = false
  }, [currentValue])

  useEffect(() => {
    if (!currentValue || !url || options || defaultOption || isDataLoading || isFetching) {
      if (!currentValue) {
        setDefaultOptionData(null)
      }
      return
    }
    if (!data || fetchingDefaultRef.current) return

    const checkAndFetchDefault = async () => {
      const mapper = mapFunction || defaultMapFunction
      const mappedData = (data || []).map(mapper)

      if (hasValueInOptions(mappedData, currentValue)) {
        setDefaultOptionData(null)
        return
      }

      fetchingDefaultRef.current = true
      try {
        const detailUrl = url.endsWith('/') ? `${url}${currentValue}` : `${url}/${currentValue}`
        const result = await fetcher(detailUrl)
        const item = result && (Array.isArray(result) ? result[0] : result)
        if (item) {
          setDefaultOptionData(mapper(item))
        } else if (defaultOption) {
          setDefaultOptionData(defaultOption)
        }
      } catch (_error) {
        if (defaultOption) setDefaultOptionData(defaultOption)
      } finally {
        fetchingDefaultRef.current = false
      }
    }
    checkAndFetchDefault()
  }, [currentValue, url, data, mapFunction, options, defaultOption, isDataLoading, isFetching])

  const selectOptions = useMemo(() => {
    if (options) {
      if (currentValue && !hasValueInOptions(options, currentValue)) {
        if (defaultOption) {
          return [defaultOption, ...options]
        }
        return [{ value: currentValue, label: String(currentValue) }, ...options]
      }
      return options
    }

    const mapper = mapFunction || defaultMapFunction
    const mappedData = (data || []).map(mapper)

    if (currentValue) {
      const valueExists = hasValueInOptions(mappedData, currentValue)
      if (!valueExists) {
        if (defaultOptionData && String(defaultOptionData.value) === String(currentValue)) {
          return [defaultOptionData, ...mappedData]
        }
        if (defaultOption) {
          return [defaultOption, ...mappedData]
        }
        return [{ value: currentValue, label: String(currentValue) }, ...mappedData]
      }
    }

    if (defaultOptionData && !hasValueInOptions(mappedData, defaultOptionData.value)) {
      return [defaultOptionData, ...mappedData]
    }

    return mappedData
  }, [options, data, mapFunction, defaultOption, defaultOptionData, currentValue])

  const filterOption = onSearchSelectProp
    ? false
    : (input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())

  const selectValue = useMemo(() => {
    if (currentValue && !hasValueInOptions(selectOptions, currentValue)) {
      return currentValue
    }
    return restProps.value ?? restProps.defaultValue
  }, [currentValue, selectOptions, restProps.value, restProps.defaultValue])

  return (
    <Select
      allowClear
      showSearch
      {...restProps}
      value={selectValue}
      filterOption={filterOption}
      autoComplete="off"
      options={selectOptions}
      onSearch={value => onSearchSelect(value)}
    />
  )
}

export default SelectCustom
