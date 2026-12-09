import {actionThunk} from '@domain/redux/utils/action'
import {System} from '@domain/services/System'

import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {createAction} from '@reduxjs/toolkit'
import {ItemMaintenanceFormData, ItemMaintenancePagingParams, ItemMaintenanceParams} from '@app/model/Maintenance'
import {
  CREATE_ITEM_MAINTENANCE_REQUEST,
  CREATE_ITEM_MAINTENANCE_CLEAR_STATE,
  UPDATE_ITEM_MAINTENANCE_REQUEST,
  UPDATE_ITEM_MAINTENANCE_CLEAR_STATE,
  DELETE_ITEM_MAINTENANCE_REQUEST,
  DELETE_ITEM_MAINTENANCE_CLEAR_STATE,
  GET_DETAIL_ITEM_MAINTENANCE_REQUEST,
  GET_PAGING_ITEM_MAINTENANCE_REQUEST,
  EXPORT_ITEM_MAINTENANCE,
  EXPORT_ITEM_MAINTENANCE_CLEAR_STATE,
} from './contstants'

export const getItemMaintenancePaging =
  actionThunk<ReturnType<System['ePlantation']['ItemMaintenance']['paging']>, ItemMaintenancePagingParams>(
    GET_PAGING_ITEM_MAINTENANCE_REQUEST, {
    requestFn: System.instance.ePlantation.ItemMaintenance.paging
  })

export const updateItemMaintenance =
  actionThunk<ReturnType<System['ePlantation']['ItemMaintenance']['update']>, UpdateFormType<ItemMaintenanceFormData>>(
    UPDATE_ITEM_MAINTENANCE_REQUEST, {
    requestFn: System.instance.ePlantation.ItemMaintenance.update
  })

export const clearStateUpdateItemMaintenance = createAction(UPDATE_ITEM_MAINTENANCE_CLEAR_STATE)

export const createItemMaintenance =
  actionThunk<ReturnType<System['ePlantation']['ItemMaintenance']['create']>, CreateFormType<ItemMaintenanceFormData>>(
    CREATE_ITEM_MAINTENANCE_REQUEST, {
    requestFn: System.instance.ePlantation.ItemMaintenance.create
  })

export const clearStateCreateItemMaintenance = createAction(CREATE_ITEM_MAINTENANCE_CLEAR_STATE)

export const deleteItemMaintenance =
  actionThunk<ReturnType<System['ePlantation']['ItemMaintenance']['delete']>, DeleteFormType>(
    DELETE_ITEM_MAINTENANCE_REQUEST, {
    requestFn: System.instance.ePlantation.ItemMaintenance.delete
  })

export const clearStateDeleteItemMaintenance = createAction(DELETE_ITEM_MAINTENANCE_CLEAR_STATE)

export const getItemMaintenanceDetail =
  actionThunk<ReturnType<System['ePlantation']['ItemMaintenance']['detail']>, DetailFormType>(
    GET_DETAIL_ITEM_MAINTENANCE_REQUEST, {
    requestFn: System.instance.ePlantation.ItemMaintenance.detail
  })

export const exportMaintenance = actionThunk<ReturnType<System['ePlantation']['ItemMaintenance']['export']>, ItemMaintenanceParams>(EXPORT_ITEM_MAINTENANCE, {
  requestFn: System.instance.ePlantation.ItemMaintenance.export
})

export const clearStateExportMaintenance = createAction(EXPORT_ITEM_MAINTENANCE_CLEAR_STATE)