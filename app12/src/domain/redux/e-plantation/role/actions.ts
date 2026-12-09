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

export const createRole = actionThunk<ReturnType<System['ePlantation']['role']['create']>, CreateFormType<RoleFormData>>(CREATE_ROLE_REQUEST, {
  requestFn: System.instance.ePlantation.role.create
})

export const clearStateCreateRole = createAction(CREATE_ROLE_CLEAR_STATE)

export const updateRole = actionThunk<ReturnType<System['ePlantation']['role']['update']>, UpdateFormType<RoleFormData>>(UPDATE_ROLE_REQUEST, {
  requestFn: System.instance.ePlantation.role.update
})

export const clearStateUpdateRole = createAction(UPDATE_ROLE_CLEAR_STATE)

export const deleteRole = actionThunk<ReturnType<System['ePlantation']['role']['delete']>, DeleteFormType>(DELETE_ROLE_REQUEST, {
  requestFn: System.instance.ePlantation.role.delete
})

export const clearStateDeleteRole = createAction(DELETE_ROLE_CLEAR_STATE)

export const getRolePaging = actionThunk<ReturnType<System['ePlantation']['role']['paging']>, RolePagingParams>(GET_ROLE_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.role.paging
})

export const getRoleDetail = actionThunk<ReturnType<System['ePlantation']['role']['detail']>, DetailFormType>(GET_ROLE_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.role.detail
})