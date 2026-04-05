export const DATETIME_FORMATS = {
  FULL_DATETIME: 'YYYY-MM-DD HH:mm:ss',
  DATE_ONLY: 'YYYY-MM-DD',
  TIME_ONLY: 'HH:mm:ss',
  DEFAULT: 'DD/MM/YYYY',
  DATE_DMY_TIME: 'HH:mm:ss DD/MM/YYYY',
  DATE_DMY_HM: 'DD/MM/YYYY HH:mm',
  TIME_HM: 'HH:mm',
  FULL_TIME: 'HH:mm:ss',
  ISO_DATETIME: 'YYYY-MM-DDTHH:mm:ssZ',
  MONTH_YEAR: 'MM/YYYY',
  YEAR: 'YYYY',
  QUARTER: 'Q',
  TIME_DATE_DMY: 'HH:mm DD/MM/YYYY',
  TIME_DATE_HH_MM_DMY: 'HH:mm - DD/MM/YYYY'
}
export const ACTION_TYPE = {
  CREATE: 'CREATE',
  DELETE: 'DELETE',
  UPDATE: 'UPDATE',
  EXPORT: 'EXPORT',
  VIEW: 'VIEW',
  PUBLISH: 'PUBLISH',
  COPY: 'COPY',
  CLOSE: 'CLOSE'
}
export const ROW_SELECT_TYPE = {
  CHECKBOX: 'checkbox',
  RADIO: 'radio'
}
export const POLICY_TYPE = {
  ACCOUNT_REGISTRATION: 'ACCOUNT_REGISTRATION',
  COLLABORATOR_REGISTRATION: 'COLLABORATOR_REGISTRATION',
  AWARD_POLICY: 'AWARD_POLICY'
}

export const SEARCH_TYPE = {
  INPUT: 'INPUT',
  INPUT_NUMBER: 'INPUT_NUMBER',
  INPUT_GROUP: 'INPUT_GROUP',
  SELECT: 'SELECT',
  SELECT_MULTIPLE: 'SELECT_MULTIPLE',
  RADIO: 'RADIO',
  DATE: 'DATE',
  DATETIME: 'DATETIME',
  CHECKBOX: 'CHECKBOX'
}
export const BASE_GENDER = ['common:gender.female', 'common:gender.male', 'common:gender.other']
export const BASE_STATUS = ['common:status.inactive', 'common:status.active']
export const BASE_YES_NO = ['common:status.no', 'common:status.yes']

export const USER_TYPE = {
  ADMIN: 'ADMIN',
  INTERNAL: 'INTERNAL',
  EXTERNAL: 'EXTERNAL'
}

export const YES_NO = {
  YES: 1,
  NO: 0
}

export const TOKEN_KEY = 'ambitionToken'
export const PHONE_NUMBER_REGEX = /^0[0-9]{9,10}$/
export const NUMBER_REGEX = /[\d\s]+$/
export const TABLE_SELECT_ROW_TYPE = {
  SELECTION_COLUMN: 'SELECTION_COLUMN',
  EXPAND_COLUMN: 'EXPAND_COLUMN',
  SELECTION_ALL: 'SELECTION_ALL',
  SELECTION_INVERT: 'SELECTION_INVERT',
  SELECTION_NONE: 'SELECTION_NONE'
}
export const CUSTOMER_TYPE = {
  PERSONAL: 'PERSONAL',
  BUSINESS: 'BUSINESS'
}

export const ACCOUNT_TYPE = {
  EXTERNAL: 'EXTERNAL',
  INTERNAL: 'INTERNAL'
}

export const CANDIDATE_TYPE = {
  REFERRED: 'referred',
  SELF: 'self'
}

export const CANDIDATE_ACCOUNT_STATUS = {
  ALL: 'all',
  NO_ACCOUNT: 'no_account',
  ACTIVE: 'active',
  INACTIVE: 'inactive'
}

export const FAST_DEBOUNCE = 250
export const SLOW_DEBOUNCE = 1000
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504
}

export const INTEGER_MAX_VALUE = 2000000000

export const STAY_STATUS = {
  UNREGISTERED: 'Chưa đăng ký tạm trú',
  TEMPORARY: 'Đã đăng ký tạm trú',
  PERMANENT: 'Đã có hộ khẩu thường trú'
}

export const RECRUITMENT_PROCESS_STAGE = {
  TODO: 'TODO',
  PROCESSING: 'PROCESSING',
  TRANNING: 'TRANNING',
  ONBOARD: 'ONBOARD',
  OFFBOARD: 'OFFBOARD',
  INTERVIEW: 'INTERVIEW',
  ONBOARD_WARRANTY: 'ONBOARD_WARRANTY'
}

export const RECRUITMENT_PROCESS_STATUS = {
  PASS: 'PASS',
  FAIL: 'FAIL',
  BACKUP: 'BACKUP',
  CANCEL: 'CANCEL',
  ERROR: 'ERROR',
  MISSED_CALL: 'MISSED_CALL',
  WAITING: 'WAITING',
  OFFBOARD: 'OFFBOARD'
}

export const ACTION_HISTORY_TYPE = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  LOCK: 'LOCK',
  UNLOCK: 'UNLOCK',
  CHANGE_PHONE_NUMBER: 'CHANGE_PHONE_NUMBER',
  ADD_BLACKLIST: 'ADD_BLACKLIST',
  REMOVE_BLACKLIST: 'REMOVE_BLACKLIST'
}
export const DOCUMENT_TYPE = {
  IDENTITY: 'IDENTITY',
  PASSPORT: 'PASSPORT'
}
export const REGISTRATION_STATUS = {
  PENDING: 'PENDING',
  REJECTED: 'REJECTED',
  APPROVED: 'APPROVED',
  UNAUTHENTICATED: 'UNAUTHENTICATED'
}

export const ADDRESS_MERGE_TYPE = {
  BEFORE: 'BEFORE',
  AFTER: 'AFTER'
}

export const JOB_TYPE = {
  OFFICE: 'OFFICE',
  PRODUCT: 'PRODUCT',
  SITE: 'SITE'
}

export const RECRUITMENT_POSTING_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  EXPIRED: 'EXPIRED',
  CLOSED: 'CLOSED',
  SCHEDULED: 'SCHEDULED'
}

export const PROCESS_CONFIG = {
  SUBMIT: { order: 1, required: true }, // Nộp hồ sơ
  SCAN: { order: 2, required: true }, // Scan hồ sơ
  PREVIEW: { order: 3, isDataBonus: true }, // Sơ vấn -> Thưởng data
  IV_ROUND_01: { order: 4 }, // PV Vòng 1
  IV_ROUND_02: { order: 5 }, // PV Vòng 2
  IV_ROUND_03: { order: 6 }, // PV Vòng 3
  TRN_V1: { order: 7 }, // Training V1
  TRN_V2: { order: 8 }, // Training V2
  TRN_V3: { order: 9 }, // Training V3
  ONB_START: { order: 10, required: true }, // Onboard
  ONB_WAR: { order: 11, required: true }, // Onboard bảo hành
  FINISH: { order: 12, required: true, noCommission: true } // Offboard
}

export const PLATFORM = {
  IOS: 'IOS',
  ANDROID: 'ANDROID'
}

export const COLLABORATOR_REWARD_TYPE = ['REFERRAL', 'LEVEL_UP', 'KPI_ACHIEVED', 'ONBOARD']
export const COLLABORATOR_REWARD_TYPE_MAP = {
  REFERRAL: 'REFERRAL',
  LEVEL_UP: 'LEVEL_UP',
  KPI_ACHIEVED: 'KPI_ACHIEVED',
  ONBOARD: 'ONBOARD'
}

export const COLLABORATOR_REWARD_STATUS = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED'
}

export const MESSAGE_TYPE = {
  EMAIL: 'EMAIL',
  SMS: 'SMS',
  NOTIFICATION: 'NOTIFICATION',
  ZALO: 'ZALO'
}

export const MESSAGE_TYPE_COLOR = {
  [MESSAGE_TYPE.EMAIL]: 'blue',
  [MESSAGE_TYPE.SMS]: 'green',
  [MESSAGE_TYPE.NOTIFICATION]: 'orange',
  [MESSAGE_TYPE.ZALO]: 'purple'
}

export const MESSAGE_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  SUCCESS: 'SUCCESS',
  FAIL: 'FAIL'
}

export const MESSAGE_STATUS_COLOR = {
  [MESSAGE_STATUS.PENDING]: 'default',
  [MESSAGE_STATUS.IN_PROGRESS]: 'processing',
  [MESSAGE_STATUS.SUCCESS]: 'success',
  [MESSAGE_STATUS.FAIL]: 'error'
}

export const APPLICATION_LOG_STATUS = {
  SUCCESS: 1,
  ERROR: 0
}

export const APPLICATION_LOG_STATUS_TAG_COLOR = {
  [APPLICATION_LOG_STATUS.SUCCESS]: 'success',
  [APPLICATION_LOG_STATUS.ERROR]: 'error'
}
