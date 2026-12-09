import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { RoleFormData, RolePagingParams } from '@app/model/Role'
import {
  CREATE_ROLE_CLEAR_STATE,
  CREATE_ROLE_REQUEST,
  DELETE_ROLE_CLEAR_STATE,
  DELETE_ROLE_REQUEST,
  UPDATE_ROLE_CLEAR_STATE,
  UPDATE_ROLE_REQUEST,
  GET_ROLE_PAGING_REQUEST,
  GET_ROLE_DETAIL_REQUEST,
} from '@domain/redux/e-plantation/role/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'
import {OrganizationExportParams, OrganizationListParams} from '@app/model/Organization'
import {GET_ORGANIZATION_LIST_REQUEST} from '@domain/redux/e-plantation/organization/constants'
import {EXPORT_ROLES_CLEAR_STATE, EXPORT_ROLES_REQUEST, GET_ROLE_LIST_REQUEST} from '@domain/redux/user/role/constants'
import * as t from '@domain/redux/e-plantation/employee/constants'

export const createRole = actionThunk<ReturnType<System['user']['role']['create']>, CreateFormType<RoleFormData>>(CREATE_ROLE_REQUEST, {
  requestFn: System.instance.user.role.create
})

export const clearStateCreateRole = createAction(CREATE_ROLE_CLEAR_STATE)

export const updateRole = actionThunk<ReturnType<System['user']['role']['update']>, UpdateFormType<RoleFormData>>(UPDATE_ROLE_REQUEST, {
  requestFn: System.instance.user.role.update
})

export const clearStateUpdateRole = createAction(UPDATE_ROLE_CLEAR_STATE)

export const deleteRole = actionThunk<ReturnType<System['user']['role']['delete']>, DeleteFormType>(DELETE_ROLE_REQUEST, {
  requestFn: System.instance.user.role.delete
})

export const clearStateDeleteRole = createAction(DELETE_ROLE_CLEAR_STATE)

export const getRolePaging = actionThunk<ReturnType<System['user']['role']['paging']>, RolePagingParams>(GET_ROLE_PAGING_REQUEST, {
  requestFn: System.instance.user.role.paging
})

export const getRoleDetail = actionThunk<ReturnType<System['user']['role']['detail']>, DetailFormType>(GET_ROLE_DETAIL_REQUEST, {
  requestFn: System.instance.user.role.detail
})

export const getRoleList = actionThunk<ReturnType<System['user']['role']['list']>, OrganizationListParams>(GET_ROLE_LIST_REQUEST, {
  requestFn: System.instance.user.role.list
})

export const exportRolesCsv = actionThunk<ReturnType<System['user']['role']['exportCsv']>, OrganizationExportParams>(EXPORT_ROLES_REQUEST, {
  requestFn: System.instance.ePlantation.employee.exportCsv
})

export const clearStateExportRolesCsv = createAction(EXPORT_ROLES_CLEAR_STATE)