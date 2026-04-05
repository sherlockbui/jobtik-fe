export const PERMISSION_KEY = {
  USER: {
    CREATE: 'ADMIN.UserController.create',
    DELETE: 'ADMIN.UserController.delete',
    GET_PAGE: 'ADMIN.UserController.getPage',
    GET_USER_COMPANY_PAGE: 'ADMIN.UserController.getUserCompanyPage',
    UPDATE: 'ADMIN.UserController.update',
    EXPORT: 'ADMIN.UserController.export'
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
    ATTACH_MENU: 'ADMIN.RoleController.attachMenu',
    UPDATE_PERMISSION: 'ADMIN.RoleController.updatePermissions',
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
  }
}
