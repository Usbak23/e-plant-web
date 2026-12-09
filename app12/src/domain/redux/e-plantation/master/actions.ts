import {StandardParam} from '@app/model/Base'
import {
  GET_MODULE_ACCESS_REQUEST, GET_PROVINCE_LIST_REQUEST, GET_TYPE_EMPLOYEES_REQUEST, GET_UOM_REQUEST, GET_YEAR_RANGE, GET_FOREMAN, GET_WORK_STATUS, GET_SUPERVISION, GET_GROUP_COST, GET_UNIT_LOAD, GET_ALL_LOAD
} from '@domain/redux/e-plantation/master/constants'
import {actionThunk} from '@domain/redux/utils/action'
import {System} from '@domain/services/System'
import {AllLoadParams, AllLoadType, GroupCostType, ModuleAccessParam, SupervisionType, TypeEmployeeParams, TypeFormanParams, TypeWorkstatus, UnitLoadParams, UnitLoadType} from '@app/model/Master'
import {ArgsOptions} from '@app/model/ComponentProps'

export const getProvinceList = actionThunk<ReturnType<System['ePlantation']['master']['provinces']>, StandardParam>(GET_PROVINCE_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.master.provinces
})

export const getTypeEmployees = actionThunk<ReturnType<System['ePlantation']['master']['typeEmployees']>, TypeEmployeeParams>(GET_TYPE_EMPLOYEES_REQUEST, {
  requestFn: System.instance.ePlantation.master.typeEmployees
})

export const getForeman = actionThunk<ReturnType<System['ePlantation']['master']['getForeman']>, TypeFormanParams>(GET_FOREMAN, {
  requestFn: System.instance.ePlantation.master.getForeman
})

export const getModules = actionThunk<ReturnType<System['ePlantation']['master']['getModules']>, ModuleAccessParam>(GET_MODULE_ACCESS_REQUEST, {
  requestFn: System.instance.ePlantation.master.getModules
})

export const getYearRange = actionThunk<ReturnType<System['ePlantation']['master']['getYearRange']>, ArgsOptions>(GET_YEAR_RANGE, {
  requestFn: System.instance.ePlantation.master.getYearRange
})

export const getUom = actionThunk<ReturnType<System['ePlantation']['master']['getUom']>, ArgsOptions>(GET_UOM_REQUEST, {
  requestFn: System.instance.ePlantation.master.getUom
})

export const getWorkStatus = actionThunk<ReturnType<System['ePlantation']['master']['getWorkStatus']>, TypeWorkstatus[]>(GET_WORK_STATUS, {
  requestFn: System.instance.ePlantation.master.getWorkStatus
})

export const getSupervisions = actionThunk<ReturnType<System['ePlantation']['master']['getSupervisions']>, SupervisionType[]>(GET_SUPERVISION, {
  requestFn: System.instance.ePlantation.master.getSupervisions
})

export const getGroupCost = actionThunk<ReturnType<System['ePlantation']['master']['getGroupCost']>, GroupCostType[]>(GET_GROUP_COST, {
  requestFn: System.instance.ePlantation.master.getGroupCost
})

export const unitLoad = actionThunk<ReturnType<System['ePlantation']['master']['unitLoad']>, UnitLoadParams>(GET_UNIT_LOAD, {
  requestFn: System.instance.ePlantation.master.unitLoad
})


export const getAllLoad = actionThunk<ReturnType<System['ePlantation']['master']['getAllLoad']>, AllLoadParams>(GET_ALL_LOAD, {
  requestFn: System.instance.ePlantation.master.getAllLoad
})
