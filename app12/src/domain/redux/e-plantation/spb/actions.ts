import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { SPBExportParams, SPBFormData, SPBListParams, SPBPagingParams } from '@app/model/Spb'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'
import { 
    CREATE_SPB_CLEAR_STATE, 
    CREATE_SPB_REQUEST, 
    DELETE_SPB_CLEAR_STATE, 
    DELETE_SPB_REQUEST, 
    EXPORT_SPB_CLEAR_STATE, 
    EXPORT_SPB_REQUEST, 
    GET_SPB_DETAIL_REQUEST, 
    GET_SPB_DETAIL_REQUEST_CLEAR_STATE, 
    GET_SPB_LIST_REQUEST, 
    GET_SPB_PAGING_REQUEST, 
    UPDATE_SPB_CLEAR_STATE, 
    UPDATE_SPB_REQUEST 
} from './constants'

export const createSPB = actionThunk<ReturnType<System['ePlantation']['SPB']['create']>, CreateFormType<SPBFormData>>(CREATE_SPB_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.create
})

export const clearStateCreateSPB = createAction(CREATE_SPB_CLEAR_STATE)

export const updateSPB = actionThunk<ReturnType<System['ePlantation']['SPB']['update']>, UpdateFormType<SPBFormData>>(UPDATE_SPB_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.update
})

export const clearStateUpdateSPB = createAction(UPDATE_SPB_CLEAR_STATE)

export const deleteSPB = actionThunk<ReturnType<System['ePlantation']['SPB']['delete']>, DeleteFormType>(DELETE_SPB_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.delete
})

export const clearStateDeleteSPB = createAction(DELETE_SPB_CLEAR_STATE)

export const getSPBDetail = actionThunk<ReturnType<System['ePlantation']['SPB']['detail']>, DetailFormType>(GET_SPB_DETAIL_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.detail
})

export const clearStateGetSPBDetail = createAction(GET_SPB_DETAIL_REQUEST_CLEAR_STATE)

export const getSPBPaging = actionThunk<ReturnType<System['ePlantation']['SPB']['paging']>, SPBPagingParams>(GET_SPB_PAGING_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.paging
})

export const getSPBList = actionThunk<ReturnType<System['ePlantation']['SPB']['list']>, SPBListParams>(GET_SPB_LIST_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.list
})

export const exportSPBCsv = actionThunk<ReturnType<System['ePlantation']['SPB']['exportCsv']>, SPBExportParams>(EXPORT_SPB_REQUEST, {
    requestFn: System.instance.ePlantation.SPB.exportCsv
})

export const clearStateExportSPBCsv = createAction(EXPORT_SPB_CLEAR_STATE)