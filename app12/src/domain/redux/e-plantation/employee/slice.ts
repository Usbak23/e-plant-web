import { EmployeeListCostType, EmployeePaging, EmployeeType } from '@app/model/Employee'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateEmployee,
  clearStateDeleteEmployee, clearStateExportEmployeesCsv,
  clearStateUpdateEmployee,
  createEmployee,
  deleteEmployee,
  exportEmployeesCsv,
  getEmployeeDetail,
  getEmployeeList,
  getEmployeePaging,
  updateEmployee,
  getEmployeeListCost,
} from '@domain/redux/e-plantation/employee/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  employeeDetail: makeResponse<EmployeeType, ErrorType>(),
  employeesPaging: makeResponse<EmployeePaging, ErrorType>(),
  employeesList: makeResponse<EmployeeType[], ErrorType>(),
  employeeCostList: makeResponse<EmployeeListCostType, ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type EmployeeState = typeof initialState

export const employeeSlice = createSlice({
  name: 'employeeSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE ORGANIZATION
      .addCase(createEmployee.pending, createPending('createStatus'))
      .addCase(createEmployee.fulfilled, createFulfilled('createStatus'))
      .addCase(createEmployee.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateEmployee, createResetState('createStatus'))

      // UPDATE ORGANIZATION
      .addCase(updateEmployee.pending, createPending('updateStatus'))
      .addCase(updateEmployee.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateEmployee.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateEmployee, createResetState('updateStatus'))

      // DELETE ORGANIZATION
      .addCase(deleteEmployee.pending, createPending('deleteStatus'))
      .addCase(deleteEmployee.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteEmployee.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteEmployee, createResetState('deleteStatus'))

      // GET ORGANIZATION DETAIL
      .addCase(getEmployeeDetail.pending, createPending('employeeDetail'))
      .addCase(getEmployeeDetail.fulfilled, createFulfilled('employeeDetail'))
      .addCase(getEmployeeDetail.rejected, createRejected('employeeDetail'))

      // GET ORGANIZATION PAGING
      .addCase(getEmployeePaging.pending, createPending('employeesPaging'))
      .addCase(getEmployeePaging.fulfilled, createFulfilled('employeesPaging'))
      .addCase(getEmployeePaging.rejected, createRejected('employeesPaging'))

      // GET ORGANIZATION LIST
      .addCase(getEmployeeList.pending, createPending('employeesList'))
      .addCase(getEmployeeList.fulfilled, createFulfilled('employeesList'))
      .addCase(getEmployeeList.rejected, createRejected('employeesList'))

      // GET EMPLOYEE LIST COST
      .addCase(getEmployeeListCost.pending, createPending('employeeCostList'))
      .addCase(getEmployeeListCost.fulfilled, createFulfilled('employeeCostList'))
      .addCase(getEmployeeListCost.rejected, createRejected('employeeCostList'))

      // EXPORT STATUS
      .addCase(exportEmployeesCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportEmployeesCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportEmployeesCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportEmployeesCsv, createResetState('exportCsvStatus'))
  }
})