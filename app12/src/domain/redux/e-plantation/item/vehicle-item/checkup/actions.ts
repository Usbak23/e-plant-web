import {actionThunk} from '@domain/redux/utils/action'
import {System} from '@domain/services/System'

import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {createAction} from '@reduxjs/toolkit'
import {ItemCheckupFormData, ItemCheckupPagingParams, ItemCheckupParams} from '@app/model/ItemCheckup'
import {CREATE_ITEM_CHECKUP_CLEAR_STATE, CREATE_ITEM_CHECKUP_REQUEST, DELETE_ITEM_CHECKUP_CLEAR_STATE, DELETE_ITEM_CHECKUP_REQUEST, EXPORT_ITEM_CHECKUP, EXPORT_ITEM_CHECKUP_CLEAR_STATE, GET_DETAIL_ITEM_CHECKUP_REQUEST, GET_PAGING_ITEM_CHECKUP_REQUEST, UPDATE_ITEM_CHECKUP_CLEAR_STATE, UPDATE_ITEM_CHECKUP_REQUEST} from './constants'

export const getItemCheckupPaging =
  actionThunk<ReturnType<System['ePlantation']['ItemCheckup']['paging']>, ItemCheckupPagingParams>(
    GET_PAGING_ITEM_CHECKUP_REQUEST, {
    requestFn: System.instance.ePlantation.ItemCheckup.paging
  })

export const updateItemCheckup =
  actionThunk<ReturnType<System['ePlantation']['ItemCheckup']['update']>, UpdateFormType<ItemCheckupFormData>>(
    UPDATE_ITEM_CHECKUP_REQUEST, {
    requestFn: System.instance.ePlantation.ItemCheckup.update
  })

export const clearStateUpdateItemCheckup = createAction(UPDATE_ITEM_CHECKUP_CLEAR_STATE)

export const createItemCheckup =
  actionThunk<ReturnType<System['ePlantation']['ItemCheckup']['create']>, CreateFormType<ItemCheckupFormData>>(
    CREATE_ITEM_CHECKUP_REQUEST, {
    requestFn: System.instance.ePlantation.ItemCheckup.create
  })

export const clearStateCreateItemCheckup = createAction(CREATE_ITEM_CHECKUP_CLEAR_STATE)


export const deleteItemCheckup =
  actionThunk<ReturnType<System['ePlantation']['ItemCheckup']['delete']>, DeleteFormType>(
    DELETE_ITEM_CHECKUP_REQUEST, {
    requestFn: System.instance.ePlantation.ItemCheckup.delete
  })

export const clearStateDeleteItemCheckup = createAction(DELETE_ITEM_CHECKUP_CLEAR_STATE)

export const getItemCheckupDetail =
  actionThunk<ReturnType<System['ePlantation']['ItemCheckup']['detail']>, DetailFormType>(
    GET_DETAIL_ITEM_CHECKUP_REQUEST, {
    requestFn: System.instance.ePlantation.ItemCheckup.detail
  })

export const exportCheckup = actionThunk<ReturnType<System['ePlantation']['ItemCheckup']['exportCsv']>, ItemCheckupParams>(EXPORT_ITEM_CHECKUP, {
  requestFn: System.instance.ePlantation.ItemCheckup.exportCsv
})

export const clearStateExportCheckup = createAction(EXPORT_ITEM_CHECKUP_CLEAR_STATE)