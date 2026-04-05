export const PERMISSION_KEY = {
  USER: {
    CREATE: 'ADMIN.UserController.create',
    DELETE: 'ADMIN.UserController.delete',
    GET_PAGE: 'ADMIN.UserController.getPage',
    UPDATE: 'ADMIN.UserController.update',
    EXPORT: 'ADMIN.UserController.export'
  },
  JOBTIK_ACCOUNT: {
    GET_PAGE: 'ADMIN.JobtikAccountController.getPage',
    UPDATE: 'ADMIN.JobtikAccountController.update',
    EXPORT: 'ADMIN.JobtikAccountController.export',
    UPDATE_STATUS: 'ADMIN.JobtikAccountController.updateStatus',
    UPDATE_PASSWORD: 'ADMIN.JobtikAccountController.updatePassword',
    UPDATE_RESTRICT: 'ADMIN.JobtikAccountController.updateRestrict'
  },
  RESTRICTED_ACCOUNT: {
    GET_PAGE: 'ADMIN.RestrictedAccountController.getPage',
    UPDATE_RESTRICT: 'ADMIN.RestrictedAccountController.updateRestrict'
  },
  MENU_ITEMS: {
    GET_PAGE: 'ADMIN.MenuItemController.getPage',
    UPDATE: 'ADMIN.MenuItemController.update',
    ALL: 'ADMIN.MenuItemController.getAll'
  },
  PERMISSION: {
    GET_PAGE: 'ADMIN.PermissionController.getPage',
    ALL: 'ADMIN.PermissionController.getAll'
  },
  GROUP_PERMISSION: {
    GET_PAGE: 'ADMIN.GroupPermissionController.getPage',
    ALL: 'ADMIN.GroupPermissionController.getAll'
  },
  ROLE: {
    GET_PAGE: 'ADMIN.RoleController.getPage',
    GET_ROLE_COMPANY_PAGE: 'ADMIN.RoleController.getRoleCompanyPage',
    CREATE: 'ADMIN.RoleController.create',
    UPDATE: 'ADMIN.RoleController.update',
    ATTACH_MENU: 'ADMIN.RoleController.attachMenuItems',
    UPDATE_PERMISSION: 'ADMIN.RoleController.attachPermissions',
    DELETE: 'ADMIN.RoleController.delete',
    ALL: 'ADMIN.RoleController.getAll',
    GET_BY_ID: 'ADMIN.RoleController.findOne'
  },
  CATEGORY: {
    GET_PAGE: 'ADMIN.CategoryController.getPage',
    CREATE: 'ADMIN.CategoryController.create',
    UPDATE: 'ADMIN.CategoryController.update',
    DELETE: 'ADMIN.CategoryController.delete',
    EXPORT: 'ADMIN.CategoryController.export'
  },
  POSITION: {
    GET_PAGE: 'ADMIN.PositionController.getPage',
    CREATE: 'ADMIN.PositionController.create',
    UPDATE: 'ADMIN.PositionController.update',
    DELETE: 'ADMIN.PositionController.delete',
    EXPORT: 'ADMIN.PositionController.export'
  },
  BANK: {
    GET_PAGE: 'ADMIN.BankController.getPage',
    CREATE: 'ADMIN.BankController.create',
    UPDATE: 'ADMIN.BankController.update',
    DELETE: 'ADMIN.BankController.delete',
    EXPORT: 'ADMIN.BankController.export'
  },
  LEVEL: {
    GET_PAGE: 'ADMIN.LevelController.getPage',
    CREATE: 'ADMIN.LevelController.create',
    UPDATE: 'ADMIN.LevelController.update',
    DELETE: 'ADMIN.LevelController.delete',
    EXPORT: 'ADMIN.LevelController.export'
  },
  COUNTRY: {
    GET_PAGE: 'ADMIN.CountryController.getPage',
    CREATE: 'ADMIN.CountryController.create',
    UPDATE: 'ADMIN.CountryController.update',
    DELETE: 'ADMIN.CountryController.delete',
    EXPORT: 'ADMIN.CountryController.export'
  },
  PROVINCE: {
    GET_PAGE: 'ADMIN.ProvinceController.getPage',
    CREATE: 'ADMIN.ProvinceController.create',
    UPDATE: 'ADMIN.ProvinceController.update',
    DELETE: 'ADMIN.ProvinceController.delete',
    EXPORT: 'ADMIN.ProvinceController.export'
  },
  DISTRICT: {
    GET_PAGE: 'ADMIN.DistrictController.getPage',
    CREATE: 'ADMIN.DistrictController.create',
    UPDATE: 'ADMIN.DistrictController.update',
    DELETE: 'ADMIN.DistrictController.delete',
    EXPORT: 'ADMIN.DistrictController.export'
  },
  COMMUNE: {
    GET_PAGE: 'ADMIN.CommuneController.getPage',
    CREATE: 'ADMIN.CommuneController.create',
    UPDATE: 'ADMIN.CommuneController.update',
    DELETE: 'ADMIN.CommuneController.delete',
    EXPORT: 'ADMIN.CommuneController.export'
  },
  APP_VERSION: {
    GET_PAGE: 'ADMIN.AppVersionController.getPage',
    DETAIL: 'ADMIN.AppVersionController.detail',
    CREATE: 'ADMIN.AppVersionController.create',
    UPDATE: 'ADMIN.AppVersionController.update',
    DELETE: 'ADMIN.AppVersionController.delete'
  },
  DEPARTMENT: {
    GET_PAGE: 'ADMIN.DepartmentController.getPage',
    CREATE: 'ADMIN.DepartmentController.create',
    UPDATE: 'ADMIN.DepartmentController.update',
    DELETE: 'ADMIN.DepartmentController.delete',
    EXPORT: 'ADMIN.DepartmentController.export'
  },
  POLICY: {
    GET_PAGE: 'ADMIN.PolicyController.getPage',
    CREATE: 'ADMIN.PolicyController.create',
    UPDATE: 'ADMIN.PolicyController.update',
    DELETE: 'ADMIN.PolicyController.delete',
    EXPORT: 'ADMIN.PolicyController.export'
  },
  COLLABORATOR: {
    DEAUTHENTICATE: 'ADMIN.CollaboratorController.deauthenticate',
    GET_PAGE: 'ADMIN.CollaboratorController.getPage',
    CREATE: 'ADMIN.CollaboratorController.create',
    UPDATE: 'ADMIN.CollaboratorController.update',
    DELETE: 'ADMIN.CollaboratorController.delete',
    APPROVE: 'ADMIN.CollaboratorController.approve',
    REJECT: 'ADMIN.CollaboratorController.reject'
  },
  REGISTRATION_COLLABORATOR: {
    GET_PAGE: 'ADMIN.RegistrationCollaboratorController.getPage',
    APPROVE: 'ADMIN.RegistrationCollaboratorController.approve',
    REJECT: 'ADMIN.RegistrationCollaboratorController.reject',
    ROLLBACK: 'ADMIN.RegistrationCollaboratorController.rollback',
    EXPORT: 'ADMIN.RegistrationCollaboratorController.export'
  },
  CANDIDATE_MANAGEMENT: {
    GET_PAGE: 'ADMIN.CandidateController.getPage',
    CREATE: 'ADMIN.CandidateController.create',
    UPDATE: 'ADMIN.CandidateController.update',
    DELETE: 'ADMIN.CandidateController.delete',
    EXPORT: 'ADMIN.CandidateController.export'
  },
  RECRUITMENT_POSTING: {
    GET_PAGE: 'ADMIN.RecruitmentPostingController.getPage',
    CREATE: 'ADMIN.RecruitmentPostingController.create',
    UPDATE: 'ADMIN.RecruitmentPostingController.update',
    DELETE: 'ADMIN.RecruitmentPostingController.delete',
    CLONE: 'ADMIN.RecruitmentPostingController.clone',
    CLOSE: 'ADMIN.RecruitmentPostingController.close',
    EXPORT: 'ADMIN.RecruitmentPostingController.export'
  },
  COLLABORATOR_REWARD: {
    GET_PAGE: 'ADMIN.CollaboratorRewardController.getPage',
    CREATE: 'ADMIN.CollaboratorRewardController.create',
    UPDATE: 'ADMIN.CollaboratorRewardController.update',
    DELETE: 'ADMIN.CollaboratorRewardController.delete',
    PAY: 'ADMIN.CollaboratorRewardController.pay',
    ROLLBACK: 'ADMIN.CollaboratorRewardController.rollback'
  },
  KPI_TARGET: {
    GET_PAGE: 'ADMIN.KpiTargetController.getPage',
    CREATE: 'ADMIN.KpiTargetController.create',
    UPDATE: 'ADMIN.KpiTargetController.update',
    DELETE: 'ADMIN.KpiTargetController.delete'
  },
  COLLABORATOR_VIOLATION: {
    GET_PAGE: 'ADMIN.CollaboratorViolationController.getPage',
    CREATE: 'ADMIN.CollaboratorViolationController.create',
    UPDATE: 'ADMIN.CollaboratorViolationController.update',
    DELETE: 'ADMIN.CollaboratorViolationController.delete'
  },
  CANDIDATE_APPLICATION: {
    GET_PAGE: 'ADMIN.CandidateApplicationController.getPage',
    CREATE: 'ADMIN.CandidateApplicationController.create',
    UPDATE: 'ADMIN.CandidateApplicationController.update',
    DELETE: 'ADMIN.CandidateApplicationController.delete',
    EXPORT: 'ADMIN.CandidateApplicationController.export'
  },
  COLLABORATOR_LEVEL: {
    GET_PAGE: 'ADMIN.CollaboratorLevelController.getPage',
    CREATE: 'ADMIN.CollaboratorLevelController.create',
    UPDATE: 'ADMIN.CollaboratorLevelController.update',
    DELETE: 'ADMIN.CollaboratorLevelController.delete'
  },
  COLLABORATOR_BANK: {
    GET_PAGE: 'ADMIN.CollaboratorBankController.getPage',
    CREATE: 'ADMIN.CollaboratorBankController.create',
    UPDATE: 'ADMIN.CollaboratorBankController.update',
    DELETE: 'ADMIN.CollaboratorBankController.delete'
  },
  COLLABORATOR_KPI_HISTORY: {
    GET_PAGE: 'ADMIN.CollaboratorKpiHistoryController.getPage'
  },
  COLLABORATOR_KPI_TARGET: {
    GET_PAGE: 'ADMIN.CollaboratorKpiTargetController.getPage',
    CREATE: 'ADMIN.CollaboratorKpiTargetController.create',
    UPDATE: 'ADMIN.CollaboratorKpiTargetController.update',
    DELETE: 'ADMIN.CollaboratorKpiTargetController.delete'
  },
  VIOLATION_TYPE: {
    GET_PAGE: 'ADMIN.ViolationTypeController.getPage',
    CREATE: 'ADMIN.ViolationTypeController.create',
    UPDATE: 'ADMIN.ViolationTypeController.update',
    DELETE: 'ADMIN.ViolationTypeController.delete'
  },
  ELECTRONIC_CONTRACT_TEMPLATE: {
    GET_PAGE: 'ADMIN.ElectronicContractTemplateController.getPage',
    CREATE: 'ADMIN.ElectronicContractTemplateController.create',
    UPDATE: 'ADMIN.ElectronicContractTemplateController.update',
    DELETE: 'ADMIN.ElectronicContractTemplateController.delete'
  },
  PARTNER: {
    GET_PAGE: 'ADMIN.PartnerController.getPage',
    CREATE: 'ADMIN.PartnerController.create',
    UPDATE: 'ADMIN.PartnerController.update',
    DELETE: 'ADMIN.PartnerController.delete',
    EXPORT: 'ADMIN.PartnerController.export'
  },
  WORKING_TYPE: {
    GET_PAGE: 'ADMIN.WorkingTypeController.getPage',
    CREATE: 'ADMIN.WorkingTypeController.create',
    UPDATE: 'ADMIN.WorkingTypeController.update',
    DELETE: 'ADMIN.WorkingTypeController.delete',
    EXPORT: 'ADMIN.WorkingTypeController.export'
  },
  RECRUITMENT_PROCESS: {
    GET_PAGE: 'ADMIN.RecruitmentProcessController.getPage',
    DETAIL: 'ADMIN.RecruitmentProcessController.detail',
    UPDATE: 'ADMIN.RecruitmentProcessController.update',
    EXPORT: 'ADMIN.RecruitmentProcessController.export'
  },
  APPLICATION: {
    GET_PAGE: 'ADMIN.ApplicationController.getPage',
    DETAIL: 'ADMIN.ApplicationController.detail',
    CREATE: 'ADMIN.ApplicationController.create',
    UPDATE: 'ADMIN.ApplicationController.update',
    UPDATE_LOCK: 'ADMIN.ApplicationController.updateLock'
  },
  APPLICATION_LOG: {
    GET_PAGE: 'ADMIN.ApplicationLogController.getPage'
  },
  MESSAGE: {
    GET_PAGE: 'ADMIN.MessageController.getPage'
  },
  AUDIT: {
    GET_PAGE: 'ADMIN.AuditController.getPage',
    DETAIL: 'ADMIN.AuditController.detail'
  },
  ZNS: {
    UPDATE_TOKEN: 'ADMIN.ZaloTokenController.update',
    TEST_SEND_OTP: 'ADMIN.ZaloTokenController.testSendOtp'
  }
}
