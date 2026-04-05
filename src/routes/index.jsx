import React from 'react'
import { ROUTE_PATH } from './routePath'
import { PERMISSION_KEY } from './permissionKey'

const PermissionManagement = React.lazy(() => import('../pages/permission'))
const RoleManagement = React.lazy(() => import('../pages/role'))
const MenuManagement = React.lazy(() => import('../pages/menu'))
const UserManagement = React.lazy(() => import('../pages/user'))
const UserForm = React.lazy(() => import('../pages/user/form'))
const JobtikAccountManagement = React.lazy(() => import('../pages/jobtikAccount'))
const JobtikAccountForm = React.lazy(() => import('../pages/jobtikAccount/form'))
const RestrictedAccountManagement = React.lazy(() => import('../pages/restrictedAccount'))
const Profile = React.lazy(() => import('../pages/profile'))
const Page404 = React.lazy(() => import('../pages/exception/404'))
const Page505 = React.lazy(() => import('../pages/exception/500'))
const PageUnauthorized = React.lazy(() => import('../pages/exception/unauthorized'))
const Dashboard = React.lazy(() => import('../pages/dashboard'))
const CategoryAdminManagement = React.lazy(() => import('../pages/category'))
const PositionAdminManagement = React.lazy(() => import('../pages/position'))
const BankAdminManagement = React.lazy(() => import('../pages/bank'))
const LevelAdminManagement = React.lazy(() => import('../pages/level'))
const CollaboratorLevelForm = React.lazy(() => import('../pages/collaboratorLevel/form'))
const CountryAdminManagement = React.lazy(() => import('../pages/country'))
const ProvinceAdminManagement = React.lazy(() => import('../pages/province'))
const DistrictAdminManagement = React.lazy(() => import('../pages/district'))
const CommuneAdminManagement = React.lazy(() => import('../pages/commune'))
const AppVersionAdminManagement = React.lazy(() => import('../pages/appVersion'))
const CollaboratorAdminManagement = React.lazy(() => import('../pages/collaborator'))
const CollaboratorForm = React.lazy(() => import('../pages/collaborator/form'))
const CollaboratorRegistrationForm = React.lazy(() => import('../pages/registrationCollaborator/form.jsx'))
const RegistrationCollaboratorAdminManagement = React.lazy(() => import('../pages/registrationCollaborator'))
const RecruitmentPostingAdminManagement = React.lazy(() => import('../pages/recruitmentPosting'))
const RecruitmentPostingForm = React.lazy(() => import('../pages/recruitmentPosting/form/index.jsx'))
const CollaboratorRewardAdminManagement = React.lazy(() => import('../pages/collaboratorReward'))
const KpiTargetAdminManagement = React.lazy(() => import('../pages/kpiTarget'))
const CollaboratorViolationAdminManagement = React.lazy(() => import('../pages/collaboratorViolation'))
const CandidateAdminManagement = React.lazy(() => import('../pages/candidate'))
const CandidateApplicationAdminManagement = React.lazy(() => import('../pages/candidateApplication'))
const CandidateApplicationForm = React.lazy(() => import('../pages/candidateApplication/form/index.jsx'))
const CollaboratorLevelAdminManagement = React.lazy(() => import('../pages/collaboratorLevel'))
const CollaboratorBankAdminManagement = React.lazy(() => import('../pages/collaboratorBank'))
const CollaboratorKpiHistoryAdminManagement = React.lazy(() => import('../pages/collaboratorKpiHistory'))
const CollaboratorKpiTargetAdminManagement = React.lazy(() => import('../pages/collaboratorKpiTarget'))
const DepartmentAdminManagement = React.lazy(() => import('../pages/department'))
const GrantPermission = React.lazy(() => import('../pages/grantPermission'))
const ViolationTypeAdminManagement = React.lazy(() => import('../pages/violationType'))
const ElectronicContractTemplateAdminManagement = React.lazy(() => import('../pages/electronicContractTemplate'))
const ElectronicContractTemplateForm = React.lazy(() => import('../pages/electronicContractTemplate/form'))
const PolicyAdminManagement = React.lazy(() => import('../pages/policy'))
const PolicyForm = React.lazy(() => import('../pages/policy/form'))
const PartnerAdminManagement = React.lazy(() => import('../pages/partner'))
const WorkingTypeAdminManagement = React.lazy(() => import('../pages/workingType'))
const RecruitmentProcessAdminManagement = React.lazy(() => import('../pages/recruitmentProcess'))
const RecruitmentProcessForm = React.lazy(() => import('../pages/recruitmentProcess/form'))
const ApplicationAdminManagement = React.lazy(() => import('../pages/application'))
const ApplicationLogAdminManagement = React.lazy(() => import('../pages/applicationLog'))
const MessageAdminManagement = React.lazy(() => import('../pages/message'))
const AuditAdminManagement = React.lazy(() => import('../pages/audit'))
const ZnsAdminManagement = React.lazy(() => import('../pages/znsManagement'))
export const routes = [
  {
    path: ROUTE_PATH.HOME_PAGE,
    name: 'Dashboard',
    code: 'breadcrumb.dashboard',
    component: Dashboard,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.DASHBOARD,
    name: 'Dashboard',
    code: 'breadcrumb.dashboard',
    component: Dashboard,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.CATEGORY_MANAGEMENT,
    name: 'Category Management',
    code: 'breadcrumb.categoryManagement',
    component: CategoryAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.CATEGORY.GET_PAGE
  },
  {
    path: ROUTE_PATH.POSITION_MANAGEMENT,
    name: 'Position Management',
    code: 'breadcrumb.positionManagement',
    component: PositionAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.POSITION.GET_PAGE
  },
  {
    path: ROUTE_PATH.BANK_MANAGEMENT,
    name: 'Bank Management',
    code: 'breadcrumb.bankManagement',
    component: BankAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.BANK.GET_PAGE
  },
  {
    path: ROUTE_PATH.LEVEL_MANAGEMENT,
    name: 'Level Management',
    code: 'breadcrumb.levelManagement',
    component: LevelAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.LEVEL.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_LEVEL_CREATE,
    name: 'Create Collaborator Level',
    code: 'breadcrumb.create',
    component: CollaboratorLevelForm,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_LEVEL.CREATE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_LEVEL_EDIT,
    name: 'Edit Collaborator Level',
    code: 'breadcrumb.edit',
    component: CollaboratorLevelForm,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_LEVEL.UPDATE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_LEVEL_VIEW,
    name: 'View Collaborator Level',
    code: 'breadcrumb.view',
    component: CollaboratorLevelForm,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_LEVEL.GET_PAGE
  },
  {
    path: ROUTE_PATH.COUNTRY_MANAGEMENT,
    name: 'Country Management',
    code: 'breadcrumb.countryManagement',
    component: CountryAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COUNTRY.GET_PAGE
  },
  {
    path: ROUTE_PATH.PROVINCE_MANAGEMENT,
    name: 'Province Management',
    code: 'breadcrumb.provinceManagement',
    component: ProvinceAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.PROVINCE.GET_PAGE
  },
  {
    path: ROUTE_PATH.DISTRICT_MANAGEMENT,
    name: 'District Management',
    code: 'breadcrumb.districtManagement',
    component: DistrictAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.DISTRICT.GET_PAGE
  },
  {
    path: ROUTE_PATH.COMMUNE_MANAGEMENT,
    name: 'Commune Management',
    code: 'breadcrumb.communeManagement',
    component: CommuneAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COMMUNE.GET_PAGE
  },
  {
    path: ROUTE_PATH.APP_VERSION_MANAGEMENT,
    name: 'App Version Management',
    code: 'breadcrumb.appVersionManagement',
    component: AppVersionAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.APP_VERSION.GET_PAGE
  },
  {
    path: ROUTE_PATH.DEPARTMENT_MANAGEMENT,
    name: 'Department Management',
    code: 'breadcrumb.departmentManagement',
    component: DepartmentAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.DEPARTMENT.GET_PAGE
  },
  {
    path: ROUTE_PATH.VIOLATION_TYPE_MANAGEMENT,
    name: 'Violation Type Management',
    code: 'breadcrumb.violationTypeManagement',
    component: ViolationTypeAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.VIOLATION_TYPE.GET_PAGE
  },
  {
    path: ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_MANAGEMENT,
    name: 'Electronic Contract Template Management',
    code: 'breadcrumb.electronicContractTemplateManagement',
    component: ElectronicContractTemplateAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.GET_PAGE
  },
  {
    path: ROUTE_PATH.ZNS_MANAGEMENT,
    name: 'Zalo Notification Service',
    code: 'breadcrumb.znsManagement',
    component: ZnsAdminManagement,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_CREATE,
    name: 'Create Electronic Contract Template',
    code: 'breadcrumb.create',
    component: ElectronicContractTemplateForm,
    exact: true,
    permissionKey: PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.CREATE
  },
  {
    path: ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_EDIT,
    name: 'Edit Electronic Contract Template',
    code: 'breadcrumb.edit',
    component: ElectronicContractTemplateForm,
    exact: true,
    permissionKey: PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.UPDATE
  },
  {
    path: ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_VIEW,
    name: 'View Electronic Contract Template',
    code: 'breadcrumb.view',
    component: ElectronicContractTemplateForm,
    exact: true,
    permissionKey: PERMISSION_KEY.ELECTRONIC_CONTRACT_TEMPLATE.GET_PAGE
  },
  {
    path: ROUTE_PATH.POLICY_MANAGEMENT,
    name: 'Policy Management',
    code: 'breadcrumb.policyManagement',
    component: PolicyAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.POLICY.GET_PAGE
  },
  {
    path: ROUTE_PATH.POLICY_CREATE,
    name: 'Create Policy',
    code: 'breadcrumb.create',
    component: PolicyForm,
    exact: true,
    permissionKey: PERMISSION_KEY.POLICY.CREATE
  },
  {
    path: ROUTE_PATH.POLICY_EDIT,
    name: 'Edit Policy',
    code: 'breadcrumb.edit',
    component: PolicyForm,
    exact: true,
    permissionKey: PERMISSION_KEY.POLICY.UPDATE
  },
  {
    path: ROUTE_PATH.POLICY_VIEW,
    name: 'View Policy',
    code: 'breadcrumb.view',
    component: PolicyForm,
    exact: true,
    permissionKey: PERMISSION_KEY.POLICY.GET_PAGE
  },
  {
    path: ROUTE_PATH.PARTNER_MANAGEMENT,
    name: 'Partner Management',
    code: 'breadcrumb.partnerManagement',
    component: PartnerAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.PARTNER.GET_PAGE
  },
  {
    path: ROUTE_PATH.WORKING_TYPE_MANAGEMENT,
    name: 'Working Type Management',
    code: 'breadcrumb.workingTypeManagement',
    component: WorkingTypeAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.WORKING_TYPE.GET_PAGE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_PROCESS_MANAGEMENT,
    name: 'Recruitment Process Management',
    code: 'breadcrumb.recruitmentProcessManagement',
    component: RecruitmentProcessAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_PROCESS.GET_PAGE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_PROCESS_EDIT,
    name: 'Edit Recruitment Process',
    code: 'breadcrumb.recruitmentProcessEdit',
    component: RecruitmentProcessForm,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_PROCESS.UPDATE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_PROCESS_VIEW,
    name: 'View Recruitment Process',
    code: 'breadcrumb.recruitmentProcessView',
    component: RecruitmentProcessForm,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_PROCESS.DETAIL
  },
  {
    path: ROUTE_PATH.COLLABORATOR_MANAGEMENT,
    name: 'Collaborator Management',
    code: 'breadcrumb.collaboratorManagement',
    component: CollaboratorAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR.GET_PAGE
  },
  {
    path: ROUTE_PATH.REGISTRATION_COLLABORATOR_MANAGEMENT,
    name: 'Registration Collaborator',
    code: 'breadcrumb.registrationCollaboratorManagement',
    component: RegistrationCollaboratorAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.REGISTRATION_COLLABORATOR.GET_PAGE
  },
  {
    path: ROUTE_PATH.REGISTRATION_COLLABORATOR_CREATE,
    name: 'Create Collaborator',
    code: 'breadcrumb.create',
    component: CollaboratorRegistrationForm,
    exact: true,
    permissionKey: PERMISSION_KEY.POLICY.CREATE
  },
  {
    path: ROUTE_PATH.REGISTRATION_COLLABORATOR_VIEW,
    name: 'View Collaborator',
    code: 'breadcrumb.view',
    component: CollaboratorRegistrationForm,
    exact: true,
    permissionKey: PERMISSION_KEY.REGISTRATION_COLLABORATOR.GET_PAGE
  },
  {
    path: ROUTE_PATH.REGISTRATION_COLLABORATOR_EDIT,
    name: 'Edit Collaborator',
    code: 'breadcrumb.edit',
    component: CollaboratorRegistrationForm,
    exact: true,
    permissionKey: PERMISSION_KEY.REGISTRATION_COLLABORATOR.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_VIEW,
    name: 'View Collaborator',
    code: 'breadcrumb.view',
    component: CollaboratorForm,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_EDIT,
    name: 'Edit Collaborator',
    code: 'breadcrumb.edit',
    component: CollaboratorForm,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR.UPDATE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_POSTING_MANAGEMENT,
    name: 'Recruitment Posting Management',
    code: 'breadcrumb.recruitmentPostingManagement',
    component: RecruitmentPostingAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_POSTING.GET_PAGE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_POSTING_CREATE,
    name: 'Create Recruitment Posting',
    code: 'breadcrumb.create',
    component: RecruitmentPostingForm,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_POSTING.CREATE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_POSTING_EDIT,
    name: 'Edit Recruitment Posting',
    code: 'breadcrumb.recruitmentPostingEdit',
    component: RecruitmentPostingForm,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_POSTING.UPDATE
  },
  {
    path: ROUTE_PATH.RECRUITMENT_POSTING_VIEW,
    name: 'View Recruitment Posting',
    code: 'breadcrumb.recruitmentPostingView',
    component: RecruitmentPostingForm,
    exact: true,
    permissionKey: PERMISSION_KEY.RECRUITMENT_POSTING.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_REWARD_MANAGEMENT,
    name: 'Collaborator Reward Management',
    code: 'breadcrumb.collaboratorRewardManagement',
    component: CollaboratorRewardAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_REWARD.GET_PAGE
  },
  {
    path: ROUTE_PATH.KPI_TARGET_MANAGEMENT,
    name: 'KPI Target Management',
    code: 'breadcrumb.kpiTargetManagement',
    component: KpiTargetAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.KPI_TARGET.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_VIOLATION_MANAGEMENT,
    name: 'Collaborator Violation Management',
    code: 'breadcrumb.collaboratorViolationManagement',
    component: CollaboratorViolationAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_VIOLATION.GET_PAGE
  },
  {
    path: ROUTE_PATH.CANDIDATE_MANAGEMENT,
    name: 'Candidate Management',
    code: 'breadcrumb.candidateManagement',
    component: CandidateAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.CANDIDATE_MANAGEMENT.GET_PAGE
  },
  {
    path: ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT,
    name: 'Candidate Application Management',
    code: 'breadcrumb.candidateApplicationManagement',
    component: CandidateApplicationAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.CANDIDATE_APPLICATION.GET_PAGE
  },
  {
    path: ROUTE_PATH.CANDIDATE_APPLICATION_VIEW,
    name: 'View Candidate Application',
    code: 'breadcrumb.candidateApplicationView',
    component: CandidateApplicationForm,
    exact: true,
    permissionKey: PERMISSION_KEY.CANDIDATE_APPLICATION.GET_PAGE
  },
  {
    path: ROUTE_PATH.CANDIDATE_APPLICATION_EDIT,
    name: 'Edit Candidate Application',
    code: 'breadcrumb.candidateApplicationEdit',
    component: CandidateApplicationForm,
    exact: true,
    permissionKey: PERMISSION_KEY.CANDIDATE_APPLICATION.UPDATE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_LEVEL_MANAGEMENT,
    name: 'Collaborator Level Management',
    code: 'breadcrumb.collaboratorLevelManagement',
    component: CollaboratorLevelAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_LEVEL.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_BANK_MANAGEMENT,
    name: 'Collaborator Bank Management',
    code: 'breadcrumb.collaboratorBankManagement',
    component: CollaboratorBankAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_BANK.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_KPI_HISTORY_MANAGEMENT,
    name: 'Collaborator KPI History Management',
    code: 'breadcrumb.collaboratorKpiHistoryManagement',
    component: CollaboratorKpiHistoryAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_KPI_HISTORY.GET_PAGE
  },
  {
    path: ROUTE_PATH.COLLABORATOR_KPI_TARGET_MANAGEMENT,
    name: 'Collaborator KPI Target Management',
    code: 'breadcrumb.collaboratorKpiTargetManagement',
    component: CollaboratorKpiTargetAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.COLLABORATOR_KPI_TARGET.GET_PAGE
  },
  {
    path: ROUTE_PATH.MENU_MANAGEMENT,
    name: 'Menu',
    code: 'breadcrumb.menuManagement',
    component: MenuManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.MENU_ITEMS.GET_PAGE
  },
  {
    path: ROUTE_PATH.USER_MANAGEMENT,
    name: 'User',
    code: 'breadcrumb.userManagement',
    component: UserManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.USER.GET_PAGE
  },
  {
    path: ROUTE_PATH.JOBTIK_ACCOUNT_MANAGEMENT,
    name: 'JobtikAccount',
    code: 'jobtikAccount:breadcrumb',
    component: JobtikAccountManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.JOBTIK_ACCOUNT.GET_PAGE
  },
  {
    path: ROUTE_PATH.JOBTIK_ACCOUNT_VIEW,
    name: 'View Jobtik Account',
    code: 'breadcrumb.view',
    component: JobtikAccountForm,
    exact: true,
    permissionKey: PERMISSION_KEY.JOBTIK_ACCOUNT.GET_PAGE
  },
  {
    path: ROUTE_PATH.JOBTIK_ACCOUNT_EDIT,
    name: 'Edit Jobtik Account',
    code: 'breadcrumb.edit',
    component: JobtikAccountForm,
    exact: true,
    permissionKey: PERMISSION_KEY.JOBTIK_ACCOUNT.UPDATE
  },
  {
    path: ROUTE_PATH.RESTRICTED_ACCOUNT_MANAGEMENT,
    name: 'RestrictedAccount',
    code: 'jobtikAccount:restrictedAccount.breadcrumb',
    component: RestrictedAccountManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.RESTRICTED_ACCOUNT.GET_PAGE
  },
  {
    path: ROUTE_PATH.USER_CREATE,
    name: 'Create User',
    code: 'breadcrumb.create',
    component: UserForm,
    exact: true,
    permissionKey: PERMISSION_KEY.USER.CREATE
  },
  {
    path: ROUTE_PATH.USER_EDIT,
    name: 'Edit User',
    code: 'breadcrumb.edit',
    component: UserForm,
    exact: true,
    permissionKey: PERMISSION_KEY.USER.UPDATE
  },
  {
    path: ROUTE_PATH.USER_VIEW,
    name: 'View User',
    code: 'breadcrumb.view',
    component: UserForm,
    exact: true,
    permissionKey: PERMISSION_KEY.USER.GET_PAGE
  },
  {
    path: ROUTE_PATH.ROLE_MANAGEMENT,
    name: 'Role',
    code: 'breadcrumb.roleManagement',
    component: RoleManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.ROLE.GET_PAGE
  },
  {
    path: ROUTE_PATH.GRANT_PERMISSION_TO_ROLE,
    name: 'Grant Permission to Role',
    code: 'breadcrumb.grantPermission',
    component: GrantPermission,
    exact: true,
    permissionKey: PERMISSION_KEY.ROLE.GET_PAGE
  },
  {
    path: ROUTE_PATH.GRANT_PERMISSION_TO_USER,
    name: 'Grant Permission to User',
    code: 'breadcrumb.grantPermission',
    component: GrantPermission,
    exact: true,
    permissionKey: PERMISSION_KEY.USER.GET_PAGE
  },

  {
    path: ROUTE_PATH.APPLICATION_MANAGEMENT,
    name: 'Application Management',
    code: 'breadcrumb.applicationManagement',
    component: ApplicationAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.ZNS.UPDATE_TOKEN
  },
  {
    path: ROUTE_PATH.APPLICATION_LOG_MANAGEMENT,
    name: 'Application Log Management',
    code: 'breadcrumb.applicationLogManagement',
    component: ApplicationLogAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.APPLICATION_LOG.GET_PAGE
  },
  {
    path: ROUTE_PATH.MESSAGE_MANAGEMENT,
    name: 'Message Management',
    code: 'breadcrumb.messageManagement',
    component: MessageAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.MESSAGE.GET_PAGE
  },
  {
    path: ROUTE_PATH.AUDIT_MANAGEMENT,
    name: 'Audit Management',
    code: 'breadcrumb.auditManagement',
    component: AuditAdminManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.AUDIT.GET_PAGE
  },
  {
    path: ROUTE_PATH.PERMISSION_MANAGEMENT,
    name: 'Permission',
    code: 'breadcrumb.permissionManagement',
    component: PermissionManagement,
    exact: true,
    permissionKey: PERMISSION_KEY.PERMISSION.GET_PAGE
  },
  {
    path: ROUTE_PATH.MY_PROFILE,
    name: 'Profile',
    code: 'breadcrumb.profile',
    component: Profile,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.SERVER_ERROR_PAGE,
    name: '500',
    code: 'breadcrumb.serverError',
    component: Page505,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.NOT_FOUND_PAGE,
    name: '404',
    code: 'breadcrumb.notFound',
    component: Page404,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.UNAUTHORIZED,
    name: 'Unauthorized',
    code: 'breadcrumb.unauthorized',
    component: PageUnauthorized,
    exact: true,
    unCheckPermission: true
  },
  {
    path: ROUTE_PATH.STAR_PAGE,
    name: 'Not Found',
    code: 'breadcrumb.notFound',
    component: Page404,
    exact: true,
    unCheckPermission: true
  }
]
