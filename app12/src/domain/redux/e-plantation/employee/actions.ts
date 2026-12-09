import {CreateFormType, DeleteFormType, DetailFormType, DetailUserFormType, UpdateFormType} from '@app/model/Base'
import {EmployeeFormData, EmployeeListCostParams, EmployeeListParams, EmployeePagingParams} from '@app/model/Employee'
import * as t from '@domain/redux/e-plantation/employee/constants'
import {actionThunk} from '@domain/redux/utils/action'
import {System} from '@domain/services/System'
import {createAction} from '@reduxjs/toolkit'
import {OrganizationExportParams} from '@app/model/Organization'

export const createEmployee = actionThunk<ReturnType<System['ePlantation']['employee']['create']>, CreateFormType<EmployeeFormData>>(t.CREATE_EMPLOYEE_REQUEST, {
  requestFn: System.instance.ePlantation.employee.create
})

export const clearStateCreateEmployee = createAction(t.CREATE_EMPLOYEE_CLEAR_STATE)

export const updateEmployee = actionThunk<ReturnType<System['ePlantation']['employee']['update']>, UpdateFormType<EmployeeFormData>>(t.UPDATE_EMPLOYEE_REQUEST, {
  requestFn: System.instance.ePlantation.employee.update
})

export const clearStateUpdateEmployee = createAction(t.UPDATE_EMPLOYEE_CLEAR_STATE)

export const deleteEmployee = actionThunk<ReturnType<System['ePlantation']['employee']['delete']>, DeleteFormType>(t.DELETE_EMPLOYEE_REQUEST, {
  requestFn: System.instance.ePlantation.employee.delete
})

export const clearStateDeleteEmployee = createAction(t.DELETE_EMPLOYEE_CLEAR_STATE)

export const getEmployeeDetail = actionThunk<ReturnType<System['ePlantation']['employee']['detail']>, DetailUserFormType>(t.GET_EMPLOYEE_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.employee.detail
})

export const getEmployeePaging = actionThunk<ReturnType<System['ePlantation']['employee']['paging']>, EmployeePagingParams>(t.GET_EMPLOYEE_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.employee.paging
})

export const getEmployeeList = actionThunk<ReturnType<System['ePlantation']['employee']['list']>, EmployeeListParams>(t.GET_EMPLOYEE_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.employee.list
})

export const getEmployeeListCost = actionThunk<ReturnType<System['ePlantation']['employee']['listCostEmployee']>, EmployeeListCostParams>(t.GET_EMPLOYEE_LIST_COST_REQUEST, {
  requestFn: System.instance.ePlantation.employee.listCostEmployee
})

export const exportEmployeesCsv = actionThunk<ReturnType<System['ePlantation']['employee']['exportCsv']>, OrganizationExportParams>(t.EXPORT_EMPLOYEE_REQUEST, {
  requestFn: System.instance.ePlantation.employee.exportCsv
})

export const clearStateExportEmployeesCsv = createAction(t.EXPORT_EMPLOYEE_CLEAR_STATE)