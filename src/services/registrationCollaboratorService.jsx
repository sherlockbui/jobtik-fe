import axiosClient from './Api'
import { parseFilter } from '../utils'

/**
 * Registration Collaborator API (Yêu cầu đăng ký cộng tác viên)
 * Backend: RegistrationCollaboratorController, CollaboratorController (approve/reject)
 */
export const REGISTRATION_COLLABORATOR_API = {
  LIST: '/registration-collaborators',
  EXPORT: '/registration-collaborators/export',
  MEDIA: '/registration-collaborators/{id}/media',
  BATCH_APPROVE: '/registration-collaborators/batch-approve',
  BATCH_REJECT: '/registration-collaborators/batch-reject'
}

export const COLLABORATOR_APPROVE_REJECT_API = {
  APPROVE: '/collaborators/{id}/approve',
  REJECT: '/collaborators/{id}/reject',
  ROLLBACK: '/collaborators/{id}/rollback'
}

const registrationCollaboratorService = {
  getPage: async filter => {
    const query = parseFilter(filter || {})
    const url = query ? `${REGISTRATION_COLLABORATOR_API.LIST}?${query}` : REGISTRATION_COLLABORATOR_API.LIST
    const response = await axiosClient.get(url)
    return response
  },

  getMedia: async collaboratorId => {
    const url = REGISTRATION_COLLABORATOR_API.MEDIA.replace('{id}', String(collaboratorId))
    const response = await axiosClient.get(url)
    return response
  },

  export: async filter => {
    const query = parseFilter(filter || {})
    const url = query ? `${REGISTRATION_COLLABORATOR_API.EXPORT}?${query}` : REGISTRATION_COLLABORATOR_API.EXPORT
    const response = await axiosClient.get(url, { responseType: 'blob' })
    return response
  },

  approve: async (id, payload = {}) => {
    const response = await axiosClient.patch(COLLABORATOR_APPROVE_REJECT_API.APPROVE.replace('{id}', id), {
      note: payload.note,
      sendNotification: payload.sendNotification
    })
    return response
  },

  reject: async (id, payload = {}) => {
    const response = await axiosClient.patch(COLLABORATOR_APPROVE_REJECT_API.REJECT.replace('{id}', id), {
      note: payload.note
    })
    return response
  },

  rollback: async (id, payload = {}) => {
    const response = await axiosClient.patch(COLLABORATOR_APPROVE_REJECT_API.ROLLBACK.replace('{id}', id), {
      note: payload.note
    })
    return response
  },

  batchApprove: async (ids, payload = {}) => {
    const response = await axiosClient.post(REGISTRATION_COLLABORATOR_API.BATCH_APPROVE, {
      ids,
      note: payload.note
    })
    return response
  },

  batchReject: async (ids, payload = {}) => {
    const response = await axiosClient.post(REGISTRATION_COLLABORATOR_API.BATCH_REJECT, {
      ids,
      note: payload.note
    })
    return response
  }
}

export default registrationCollaboratorService
