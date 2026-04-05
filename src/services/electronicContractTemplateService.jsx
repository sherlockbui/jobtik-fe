import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Electronic Contract Template API Constants
 */
export const ELECTRONIC_CONTRACT_TEMPLATE_API = {
  LIST: '/electronic-contract-templates',
  DETAIL: '/electronic-contract-templates/{id}',
  CREATE: '/electronic-contract-templates',
  UPDATE: '/electronic-contract-templates/{id}',
  DELETE: '/electronic-contract-templates/{id}'
}

export const ELECTRONIC_CONTRACT_FIELD_API = {
  GET_BY_CUSTOMER_TYPE: '/electronic-contract-fields'
}

/**
 * Electronic Contract Template Service Layer
 * Handles all electronic contract template-related API calls
 */
const electronicContractTemplateService = {
  getElectronicContractTemplates: async filter => {
    const apiKey = `${ELECTRONIC_CONTRACT_TEMPLATE_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getElectronicContractTemplateById: async id => {
    const response = await axiosClient.get(ELECTRONIC_CONTRACT_TEMPLATE_API.DETAIL.replace('{id}', id))
    return response
  },

  createElectronicContractTemplate: async data => {
    const response = await axiosClient.post(ELECTRONIC_CONTRACT_TEMPLATE_API.CREATE, data)
    return response
  },

  updateElectronicContractTemplate: async (id, data) => {
    const response = await axiosClient.put(ELECTRONIC_CONTRACT_TEMPLATE_API.UPDATE.replace('{id}', id), data)
    return response
  },

  deleteElectronicContractTemplate: async id => {
    const response = await axiosClient.delete(ELECTRONIC_CONTRACT_TEMPLATE_API.DELETE.replace('{id}', id))
    return response
  },

  getElectronicContractFieldsByCustomerType: async customerType => {
    const response = await axiosClient.get(
      `${ELECTRONIC_CONTRACT_FIELD_API.GET_BY_CUSTOMER_TYPE}?customerType=${customerType}`
    )
    return response
  }
}

export default electronicContractTemplateService
