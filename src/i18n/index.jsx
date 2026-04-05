import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { getCookie } from '../utils/cookie'

// Import domain-specific translations
import commonVi from './locales/vi/common.json'
import commonEn from './locales/en/common.json'
import authVi from './locales/vi/auth.json'
import authEn from './locales/en/auth.json'
import userVi from './locales/vi/user.json'
import userEn from './locales/en/user.json'
import departmentVi from './locales/vi/department.json'
import departmentEn from './locales/en/department.json'
import categoryVi from './locales/vi/category.json'
import categoryEn from './locales/en/category.json'
import roleVi from './locales/vi/role.json'
import roleEn from './locales/en/role.json'
import menuVi from './locales/vi/menu.json'
import menuEn from './locales/en/menu.json'
import positionVi from './locales/vi/position.json'
import positionEn from './locales/en/position.json'
import bankVi from './locales/vi/bank.json'
import bankEn from './locales/en/bank.json'
import levelVi from './locales/vi/level.json'
import levelEn from './locales/en/level.json'
import collaboratorLevelVi from './locales/vi/collaboratorLevel.json'
import collaboratorLevelEn from './locales/en/collaboratorLevel.json'
import countryVi from './locales/vi/country.json'
import countryEn from './locales/en/country.json'
import provinceVi from './locales/vi/province.json'
import provinceEn from './locales/en/province.json'
import districtVi from './locales/vi/district.json'
import districtEn from './locales/en/district.json'
import communeVi from './locales/vi/commune.json'
import communeEn from './locales/en/commune.json'
import profileVi from './locales/vi/profile.json'
import profileEn from './locales/en/profile.json'
import dashboardVi from './locales/vi/dashboard.json'
import dashboardEn from './locales/en/dashboard.json'
import appVersionVi from './locales/vi/appVersion.json'
import appVersionEn from './locales/en/appVersion.json'
import permissionVi from './locales/vi/permission.json'
import permissionEn from './locales/en/permission.json'
import collaboratorKpiTargetVi from './locales/vi/collaboratorKpiTarget.json'
import collaboratorKpiTargetEn from './locales/en/collaboratorKpiTarget.json'
import collaboratorKpiHistoryVi from './locales/vi/collaboratorKpiHistory.json'
import collaboratorKpiHistoryEn from './locales/en/collaboratorKpiHistory.json'
import candidateVi from './locales/vi/candidate.json'
import candidateEn from './locales/en/candidate.json'
import candidateApplicationVi from './locales/vi/candidateApplication.json'
import candidateApplicationEn from './locales/en/candidateApplication.json'
import recruitmentPostingVi from './locales/vi/recruitmentPosting.json'
import recruitmentPostingEn from './locales/en/recruitmentPosting.json'
import kpiTargetVi from './locales/vi/kpiTarget.json'
import kpiTargetEn from './locales/en/kpiTarget.json'
import collaboratorVi from './locales/vi/collaborator.json'
import collaboratorEn from './locales/en/collaborator.json'
import exceptionVi from './locales/vi/exception.json'
import exceptionEn from './locales/en/exception.json'
import validationVi from './locales/vi/validation.json'
import validationEn from './locales/en/validation.json'
import violationTypeVi from './locales/vi/violationType.json'
import violationTypeEn from './locales/en/violationType.json'
import electronicContractTemplateVi from './locales/vi/electronicContractTemplate.json'
import electronicContractTemplateEn from './locales/en/electronicContractTemplate.json'
import policyVi from './locales/vi/policy.json'
import policyEn from './locales/en/policy.json'
import partnerVi from './locales/vi/partner.json'
import partnerEn from './locales/en/partner.json'
import workingTypeVi from './locales/vi/workingType.json'
import workingTypeEn from './locales/en/workingType.json'
import recruitmentProcessVi from './locales/vi/recruitmentProcess.json'
import recruitmentProcessEn from './locales/en/recruitmentProcess.json'
import jobtikAccountVi from './locales/vi/jobtikAccount.json'
import jobtikAccountEn from './locales/en/jobtikAccount.json'
import actionHistoryVi from './locales/vi/actionHistory.json'
import actionHistoryEn from './locales/en/actionHistory.json'
import collaboratorBankVi from './locales/vi/collaboratorBank.json'
import collaboratorBankEn from './locales/en/collaboratorBank.json'
import collaboratorRewardVi from './locales/vi/collaboratorReward.json'
import collaboratorRewardEn from './locales/en/collaboratorReward.json'
import collaboratorViolationVi from './locales/vi/collaboratorViolation.json'
import collaboratorViolationEn from './locales/en/collaboratorViolation.json'
import registrationCollaboratorVi from './locales/vi/registrationCollaborator.json'
import registrationCollaboratorEn from './locales/en/registrationCollaborator.json'
import applicationVi from './locales/vi/application.json'
import applicationEn from './locales/en/application.json'
import applicationLogVi from './locales/vi/applicationLog.json'
import applicationLogEn from './locales/en/applicationLog.json'
import messageVi from './locales/vi/message.json'
import messageEn from './locales/en/message.json'
import auditVi from './locales/vi/audit.json'
import auditEn from './locales/en/audit.json'
import znsVi from './locales/vi/zns.json'
import znsEn from './locales/en/zns.json'

// Function to get language from user or browser
const getInitialLanguage = () => {
  // Try to get from cookie (set when user logs in)
  const storedLang = getCookie('user_language')
  if (storedLang && ['vn', 'en'].includes(storedLang)) {
    return storedLang
  }

  // Fallback to browser language
  const browserLang = navigator.language || navigator.userLanguage
  return browserLang.startsWith('vi') ? 'vn' : 'en'
}

i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'vn',
    debug: false,
    lng: getInitialLanguage(),
    localeDetection: true,
    detection: {
      order: ['cookie', 'navigator'],
      caches: ['cookie'],
      lookupCookie: 'user_language'
    },
    resources: {
      en: {
        common: commonEn,
        auth: authEn,
        user: userEn,
        department: departmentEn,
        category: categoryEn,
        role: roleEn,
        menu: menuEn,
        position: positionEn,
        bank: bankEn,
        level: levelEn,
        collaboratorLevel: collaboratorLevelEn,
        country: countryEn,
        province: provinceEn,
        district: districtEn,
        commune: communeEn,
        profile: profileEn,
        dashboard: dashboardEn,
        appVersion: appVersionEn,
        permission: permissionEn,
        collaboratorKpiTarget: collaboratorKpiTargetEn,
        collaboratorKpiHistory: collaboratorKpiHistoryEn,
        candidate: candidateEn,
        candidateApplication: candidateApplicationEn,
        recruitmentPosting: recruitmentPostingEn,
        kpiTarget: kpiTargetEn,
        collaborator: collaboratorEn,
        exception: exceptionEn,
        validation: validationEn,
        violationType: violationTypeEn,
        electronicContractTemplate: electronicContractTemplateEn,
        policy: policyEn,
        partner: partnerEn,
        workingType: workingTypeEn,
        recruitmentProcess: recruitmentProcessEn,
        jobtikAccount: jobtikAccountEn,
        actionHistory: actionHistoryEn,
        collaboratorBank: collaboratorBankEn,
        collaboratorReward: collaboratorRewardEn,
        collaboratorViolation: collaboratorViolationEn,
        registrationCollaborator: registrationCollaboratorEn,
        application: applicationEn,
        applicationLog: applicationLogEn,
        message: messageEn,
        audit: auditEn,
        zns: znsEn
      },
      vn: {
        common: commonVi,
        auth: authVi,
        user: userVi,
        department: departmentVi,
        category: categoryVi,
        role: roleVi,
        menu: menuVi,
        position: positionVi,
        bank: bankVi,
        level: levelVi,
        collaboratorLevel: collaboratorLevelVi,
        country: countryVi,
        province: provinceVi,
        district: districtVi,
        commune: communeVi,
        profile: profileVi,
        dashboard: dashboardVi,
        appVersion: appVersionVi,
        permission: permissionVi,
        collaboratorKpiTarget: collaboratorKpiTargetVi,
        collaboratorKpiHistory: collaboratorKpiHistoryVi,
        candidate: candidateVi,
        candidateApplication: candidateApplicationVi,
        recruitmentPosting: recruitmentPostingVi,
        kpiTarget: kpiTargetVi,
        collaborator: collaboratorVi,
        exception: exceptionVi,
        validation: validationVi,
        violationType: violationTypeVi,
        electronicContractTemplate: electronicContractTemplateVi,
        policy: policyVi,
        partner: partnerVi,
        workingType: workingTypeVi,
        recruitmentProcess: recruitmentProcessVi,
        jobtikAccount: jobtikAccountVi,
        actionHistory: actionHistoryVi,
        collaboratorBank: collaboratorBankVi,
        collaboratorReward: collaboratorRewardVi,
        collaboratorViolation: collaboratorViolationVi,
        registrationCollaborator: registrationCollaboratorVi,
        application: applicationVi,
        applicationLog: applicationLogVi,
        message: messageVi,
        audit: auditVi,
        zns: znsVi
      }
    },
    defaultNS: 'common',
    ns: [
      'common',
      'auth',
      'user',
      'department',
      'category',
      'role',
      'menu',
      'position',
      'bank',
      'level',
      'collaboratorLevel',
      'country',
      'province',
      'district',
      'commune',
      'profile',
      'dashboard',
      'appVersion',
      'permission',
      'collaboratorKpiTarget',
      'collaboratorKpiHistory',
      'candidate',
      'candidateApplication',
      'recruitmentPosting',
      'kpiTarget',
      'collaborator',
      'exception',
      'validation',
      'violationType',
      'electronicContractTemplate',
      'policy',
      'partner',
      'workingType',
      'jobtikAccount',
      'actionHistory',
      'collaboratorBank',
      'collaboratorReward',
      'collaboratorViolation',
      'application',
      'applicationLog',
      'message',
      'audit',
      'zns'
    ],
    interpolation: {
      escapeValue: false
    }
  })

export default i18next
