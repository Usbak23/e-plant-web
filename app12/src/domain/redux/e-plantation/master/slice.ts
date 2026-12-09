import {AllLoadType, ForemanType, GroupCostType, ModuleAccess, ProvinceType, SupervisionType, TypeEmployee, TypeWorkstatus, UnitLoadType} from '@app/model/Master'
import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
import {
  getModules,
  getProvinceList,
  getTypeEmployees, getUom,
  getYearRange,
  getForeman,
  getWorkStatus,
  getSupervisions,
  getGroupCost,
  getAllLoad,
  unitLoad,
} from '@domain/redux/e-plantation/master/actions'
import {createFulfilled, createPending, createRejected, makeResponse} from '@domain/redux/utils/state'
import {createSlice} from '@reduxjs/toolkit'
import {UnboxPromise} from '@app/model/Base'
import {Master} from '@domain/services/e-plantation/Master'

export const initialState = {
  provinces: makeResponse<ProvinceType[], ErrorType>(),
  typeEmployees: makeResponse<TypeEmployee[], HTTPErrorType>(),
  getWorkStatus: makeResponse<TypeWorkstatus[], HTTPErrorType>(),
  getSupervisions: makeResponse<SupervisionType[], HTTPErrorType>(),
  getGroupCost: makeResponse<GroupCostType[], HTTPErrorType>(),
  foreman: makeResponse<ForemanType[], HTTPErrorType>(),
  modules: makeResponse<ModuleAccess[], HTTPErrorType>(),
  yearRange: makeResponse<number[], ErrorType>(),
  allLoad: makeResponse<AllLoadType[], HTTPErrorType>(),
  unitLoad: makeResponse<UnitLoadType[], HTTPErrorType>(),
  uom: makeResponse<UnboxPromise<ReturnType<Master['getUom']>>['data']['response'], HTTPErrorType>()
}

export type MasterState = typeof initialState

export const masterSlice = createSlice({
  name: 'masterSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // GET PROVINCE LIST
      .addCase(getProvinceList.pending, createPending('provinces'))
      .addCase(getProvinceList.fulfilled, createFulfilled('provinces'))
      .addCase(getProvinceList.rejected, createRejected('provinces'))

      // GET TYPE EMPLOYEES
      .addCase(getTypeEmployees.pending, createPending('typeEmployees'))
      .addCase(getTypeEmployees.fulfilled, createFulfilled('typeEmployees'))
      .addCase(getTypeEmployees.rejected, createRejected('typeEmployees'))

      .addCase(getWorkStatus.pending, createPending('getWorkStatus'))
      .addCase(getWorkStatus.fulfilled, createFulfilled('getWorkStatus'))
      .addCase(getWorkStatus.rejected, createRejected('getWorkStatus'))

      .addCase(getSupervisions.pending, createPending('getSupervisions'))
      .addCase(getSupervisions.fulfilled, createFulfilled('getSupervisions'))
      .addCase(getSupervisions.rejected, createRejected('getSupervisions'))

      // GET FOREMAN
      .addCase(getForeman.pending, createPending('foreman'))
      .addCase(getForeman.fulfilled, createFulfilled('foreman'))
      .addCase(getForeman.rejected, createRejected('foreman'))

      // GET FOREMAN
      .addCase(getGroupCost.pending, createPending('getGroupCost'))
      .addCase(getGroupCost.fulfilled, createFulfilled('getGroupCost'))
      .addCase(getGroupCost.rejected, createRejected('getGroupCost'))

      // GET MODULES
      .addCase(getModules.pending, createPending('modules'))
      .addCase(getModules.fulfilled, createFulfilled('modules'))
      .addCase(getModules.rejected, createRejected('modules'))

      // GET YEAR RANGE
      .addCase(getYearRange.pending, createPending('yearRange'))
      .addCase(getYearRange.fulfilled, createFulfilled('yearRange'))
      .addCase(getYearRange.rejected, createRejected('yearRange'))

      // ALL LOAD
      .addCase(getAllLoad.pending, createPending('allLoad'))
      .addCase(getAllLoad.fulfilled, createFulfilled('allLoad'))
      .addCase(getAllLoad.rejected, createRejected('allLoad'))

      .addCase(unitLoad.pending, createPending('unitLoad'))
      .addCase(unitLoad.fulfilled, createFulfilled('unitLoad'))
      .addCase(unitLoad.rejected, createRejected('unitLoad'))

      // GET UOM
      .addCase(getUom.pending, createPending(Object.keys(initialState)[4]))
      .addCase(getUom.fulfilled, createFulfilled(Object.keys(initialState)[4]))
      .addCase(getUom.rejected, createRejected(Object.keys(initialState)[4]))
  }
})