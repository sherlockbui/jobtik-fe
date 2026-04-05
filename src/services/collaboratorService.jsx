import axiosClient from './Api'
import { parseFilter, formatDate } from '../utils'
import { DOCUMENT_TYPE, DATETIME_FORMATS } from '../utils/constants'

/**
 * Collaborator API Constants
 */
export const COLLABORATOR_API = {
  LIST: '/collaborators',
  DETAIL: '/collaborators/{id}',
  EXPORT: '/collaborators/export',
  CREATE: '/collaborators',
  UPDATE: '/collaborators/{id}',
  DELETE: '/collaborators/{id}',
  APPROVE: '/collaborators/{id}/approve',
  DEAUTHENTICATE: '/collaborators/{id}/deauthenticate'
}

/**
 * Collaborator Service Layer
 * Handles all collaborator-related API calls
 */
const collaboratorService = {
  getCollaborators: async filter => {
    const apiKey = `${COLLABORATOR_API.LIST}?${parseFilter(filter || {})}`
    const response = await axiosClient.get(apiKey)
    return response
  },

  getCollaboratorById: async id => {
    const response = await axiosClient.get(COLLABORATOR_API.DETAIL.replace('{id}', id))
    return response
  },

  createCollaborator: async data => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
    const response = await axiosClient.post(COLLABORATOR_API.CREATE, data, config)
    return response
  },

  /**
   * Build FormData for collaborator update from form values
   * @param {Object} values - Form values
   * @param {boolean} isBusiness - Whether collaborator is business type
   * @returns {FormData}
   */
  buildUpdateCollaboratorFormData: (values, isBusiness) => {
    const formData = new FormData()
    const hasValue = v => v !== undefined && v !== null

    if (hasValue(values.userId)) formData.append('userId', values.userId)
    if (hasValue(values.legalAddress)) formData.append('legalAddress', values.legalAddress)
    if (hasValue(values.fullName)) formData.append('fullName', values.fullName)
    if (hasValue(values.currentAddress)) formData.append('currentAddress', values.currentAddress)
    if (hasValue(values.licenseNumber)) formData.append('licenseNumber', values.licenseNumber)
    if (hasValue(values.legalCommuneId)) formData.append('legalCommuneId', values.legalCommuneId)
    if (hasValue(values.legalCommuneMerge)) formData.append('legalCommuneMerge', values.legalCommuneMerge)
    if (hasValue(values.currentCommuneId)) formData.append('currentCommuneId', values.currentCommuneId)
    if (hasValue(values.currentCommuneMerge)) formData.append('currentCommuneMerge', values.currentCommuneMerge)
    if (hasValue(values.note)) formData.append('note', values.note)

    if (hasValue(values.birthday)) {
      formData.append('birthday', formatDate(values.birthday, DATETIME_FORMATS.DATE_ONLY))
    }
    if (hasValue(values.gender)) formData.append('gender', values.gender)
    if (hasValue(values.phoneNumber)) formData.append('phoneNumber', values.phoneNumber)
    if (hasValue(values.email)) formData.append('email', values.email)
    if (hasValue(values.currentJob)) formData.append('currentJob', values.currentJob)
    if (hasValue(values.documentType)) formData.append('documentType', values.documentType)

    if (values.documentType === DOCUMENT_TYPE.PASSPORT) {
      if (hasValue(values.identityNumber)) formData.append('passportNo', values.identityNumber)
      if (hasValue(values.identityIssuedDate)) {
        formData.append('passportDate', formatDate(values.identityIssuedDate, DATETIME_FORMATS.DATE_ONLY))
      }
      if (hasValue(values.identityExpiredDate)) {
        formData.append('passportExpiry', formatDate(values.identityExpiredDate, DATETIME_FORMATS.DATE_ONLY))
      }
    } else {
      if (hasValue(values.identityNumber)) formData.append('identityNumber', values.identityNumber)
      if (hasValue(values.identityIssuedDate)) {
        formData.append('identityIssuedDate', formatDate(values.identityIssuedDate, DATETIME_FORMATS.DATE_ONLY))
      }
      if (hasValue(values.identityExpiredDate)) {
        formData.append('identityExpiredDate', formatDate(values.identityExpiredDate, DATETIME_FORMATS.DATE_ONLY))
      }
      if (hasValue(values.identityIssuedPlace)) formData.append('identityIssuedPlace', values.identityIssuedPlace)
    }

    if (hasValue(values.businessSector)) formData.append('businessSector', values.businessSector)
    if (hasValue(values.establishedDate)) {
      formData.append('establishedDate', formatDate(values.establishedDate, DATETIME_FORMATS.DATE_ONLY))
    }
    if (hasValue(values.licenseIssuePlace)) formData.append('licenseIssuePlace', values.licenseIssuePlace)

    if (isBusiness) {
      if (hasValue(values.representativeFullName))
        formData.append('representativeFullName', values.representativeFullName)
      if (hasValue(values.representativeBirthday)) {
        formData.append('representativeBirthday', formatDate(values.representativeBirthday, DATETIME_FORMATS.DATE_ONLY))
      }
      if (hasValue(values.representativeGender)) formData.append('representativeGender', values.representativeGender)
      if (hasValue(values.representativePosition))
        formData.append('representativePosition', values.representativePosition)
      if (hasValue(values.representativeDocumentType))
        formData.append('representativeDocumentType', values.representativeDocumentType)
      if (hasValue(values.representativeIdentityNumber))
        formData.append('representativeIdentityNumber', values.representativeIdentityNumber)
      if (hasValue(values.representativePhoneNumber))
        formData.append('representativePhoneNumber', values.representativePhoneNumber)
      if (hasValue(values.representativeEmail)) formData.append('representativeEmail', values.representativeEmail)
      if (hasValue(values.representativeAddress)) formData.append('representativeAddress', values.representativeAddress)
      if (hasValue(values.representativeProvinceId))
        formData.append('representativeProvinceId', values.representativeProvinceId)
      if (hasValue(values.representativeDistrictId))
        formData.append('representativeDistrictId', values.representativeDistrictId)
      if (hasValue(values.representativeCommuneId))
        formData.append('representativeCommuneId', values.representativeCommuneId)
      if (hasValue(values.addressMergeType)) formData.append('addressMergeType', values.addressMergeType)
    }

    if (values.collaboratorBanks && Array.isArray(values.collaboratorBanks)) {
      values.collaboratorBanks.forEach((bank, index) => {
        if (!hasValue(bank.bankId)) return
        if (hasValue(bank.id)) formData.append(`collaboratorBanks[${index}][id]`, bank.id)
        formData.append(`collaboratorBanks[${index}][bankId]`, bank.bankId)
        if (hasValue(bank.bankAccountName))
          formData.append(`collaboratorBanks[${index}][bankAccountName]`, bank.bankAccountName)
        if (hasValue(bank.bankAccountNumber))
          formData.append(`collaboratorBanks[${index}][bankAccountNumber]`, bank.bankAccountNumber)
      })
    }

    const singleImageFields = ['identityFront', 'identityBack', 'passport', 'portrait']
    const multiImageFields = ['registrationBusinessImages', 'electronicContractImages']

    singleImageFields.forEach(fieldName => {
      if (values[fieldName] && Array.isArray(values[fieldName])) {
        const file = values[fieldName][0]
        if (!file) return

        const raw = file.originFileObj || file
        if (raw instanceof File || raw instanceof Blob) {
          formData.append(fieldName, raw)
        } else if (file.url) {
          formData.append(`${fieldName}Urls`, file.url)
        }
      }
    })

    multiImageFields.forEach(fieldName => {
      if (values[fieldName] && Array.isArray(values[fieldName])) {
        values[fieldName].forEach(file => {
          if (!file) return

          const raw = file.originFileObj || file

          if (raw instanceof File || raw instanceof Blob) {
            formData.append(`${fieldName}[]`, raw)
          } else if (file.url) {
            formData.append(`${fieldName}Urls[]`, file.url)
          }
        })
      }
    })

    return formData
  },

  updateCollaborator: async (id, data) => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
    const response = await axiosClient.put(COLLABORATOR_API.UPDATE.replace('{id}', id), data, config)
    return response
  },

  deleteCollaborator: async id => {
    const response = await axiosClient.delete(COLLABORATOR_API.DELETE.replace('{id}', id))
    return response
  },

  approveCollaborator: async id => {
    const response = await axiosClient.post(COLLABORATOR_API.APPROVE.replace('{id}', id))
    return response
  },

  deauthenticateCollaborator: async (id, data) => {
    const response = await axiosClient.patch(COLLABORATOR_API.DEAUTHENTICATE.replace('{id}', id), data)
    return response
  },

  exportCollaborators: async filter => {
    const query = parseFilter(filter || {})
    const url = query ? `${COLLABORATOR_API.EXPORT}?${query}` : COLLABORATOR_API.EXPORT
    const response = await axiosClient.get(url, { responseType: 'blob' })
    return response
  }
}

export default collaboratorService
