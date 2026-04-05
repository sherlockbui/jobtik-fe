import axiosClient from './Api'
import { parseFilter } from '../utils'

export const RECRUITMENT_PROCESS_API = {
  LIST: '/recruitment-processes',
  DETAIL: '/recruitment-processes/{id}',
  UPDATE: '/recruitment-processes/{id}',
  EXPORT: '/recruitment-processes/export'
}

const recruitmentProcessService = {
  getPage: async filter => {
    const url = `${RECRUITMENT_PROCESS_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(url)
    return response
  },

  getById: async id => {
    const response = await axiosClient.get(RECRUITMENT_PROCESS_API.DETAIL.replace('{id}', id))
    return response
  },

  update: async (id, data) => {
    const response = await axiosClient.put(RECRUITMENT_PROCESS_API.UPDATE.replace('{id}', id), data)
    return response
  }
}

export default recruitmentProcessService
