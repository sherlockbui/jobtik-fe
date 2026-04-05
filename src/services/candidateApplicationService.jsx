import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Candidate Application API Constants
 */
export const CANDIDATE_APPLICATION_API = {
  LIST: '/candidate-applications',
  SIMPLE_LIST: '/candidate-applications/simple',
  DETAIL: '/candidate-applications/{id}',
  SIMPLE_DETAIL: '/candidate-applications/simple/{id}',
  CREATE: '/candidate-applications',
  UPDATE: '/candidate-applications/{id}',
  DELETE: '/candidate-applications/{id}',
  EXPORT: '/candidate-applications/export'
}

export const RECRUITMENT_ADDRESS_API = {
  LIST: 'recruitment-addresses'
}

/**
 * Candidate Application Service Layer
 * Handles all candidate application-related API calls
 */
const candidateApplicationService = {
  getCandidateApplications: async filter => {
    const apiKey = `${CANDIDATE_APPLICATION_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCandidateApplicationsSimple: async filter => {
    const apiKey = `${CANDIDATE_APPLICATION_API.SIMPLE_LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCandidateApplicationById: async id => {
    const response = await axiosClient.get(CANDIDATE_APPLICATION_API.DETAIL.replace('{id}', id))
    return response
  },

  getCandidateApplicationSimpleById: async id => {
    const response = await axiosClient.get(CANDIDATE_APPLICATION_API.SIMPLE_DETAIL.replace('{id}', id))
    return response
  },

  createCandidateApplication: async data => {
    const response = await axiosClient.post(CANDIDATE_APPLICATION_API.CREATE, data)
    return response
  },

  updateCandidateApplication: async (id, data) => {
    const formData = new FormData()
    const append = (key, value) => {
      if (value != null && value !== '') formData.append(key, value)
    }
    append('fullName', data.fullName ?? data.candidateName)
    append('birthday', typeof data.birthday?.format === 'function' ? data.birthday.format('YYYY-MM-DD') : data.birthday)
    append('gender', data.gender)
    append('email', data.email)
    append('identityNumber', data.identityNumber ?? data.identityOrPassport)
    append('heightCm', data.heightCm ?? data.height)
    append('weightKg', data.weightKg ?? data.weight)
    append('legalCommuneId', data.legalCommuneId)
    append('legalAddress', data.legalAddress ?? data.addressFull ?? data.address)
    append('legalCommuneMerge', data.legalCommuneMerge)
    append('recruitmentAddressId', data.recruitmentAddressId)
    append('experienceYears', data.experienceYears)
    append('experienceDescription', data.experienceDescription)
    append('_method', 'PUT')

    const singleImageFields = ['cvFile', 'portraitPhoto', 'fullBodyPhoto']
    singleImageFields.forEach(fieldName => {
      const list = data[fieldName]
      if (!list || !Array.isArray(list) || list.length === 0) return
      const file = list[0]
      if (!file) return

      const raw = file.originFileObj || file
      if (raw instanceof File || raw instanceof Blob) {
        formData.append(fieldName, raw)
      } else if (file.url) {
        const urlsKey = fieldName === 'cvFile' ? 'cvFileUrls' : `${fieldName}Urls`
        formData.append(urlsKey, file.url)
      }
    })

    const response = await axiosClient.put(CANDIDATE_APPLICATION_API.UPDATE.replace('{id}', id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response
  },

  deleteCandidateApplication: async id => {
    const response = await axiosClient.delete(CANDIDATE_APPLICATION_API.DELETE.replace('{id}', id))
    return response
  },

  exportCandidateApplications: async filter => {
    const apiKey = `${CANDIDATE_APPLICATION_API.EXPORT}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey, {
      responseType: 'blob'
    })
    return response
  }
}

export default candidateApplicationService
