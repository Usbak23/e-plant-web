import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {BlockExportParams, BlockFormData, BlockListParams, BlockPagingParams} from '@app/model/Block'
import {
  CREATE_BLOCK_CLEAR_STATE,
  CREATE_BLOCK_REQUEST,
  DELETE_BLOCK_CLEAR_STATE,
  DELETE_BLOCK_REQUEST, EXPORT_BLOCK_CLEAR_STATE,
  EXPORT_BLOCK_REQUEST,
  GET_BLOCK_DETAIL_REQUEST,
  GET_BLOCK_LISTFOREMAN_REQUEST,
  GET_BLOCK_LIST_REQUEST,
  GET_BLOCK_PAGING_REQUEST,
  UPDATE_BLOCK_CLEAR_STATE,
  UPDATE_BLOCK_REQUEST
} from '@domain/redux/e-plantation/block/constants'
import {actionThunk} from '@domain/redux/utils/action'
import {System} from '@domain/services/System'
import {createAction} from '@reduxjs/toolkit'

export const createBlock = actionThunk<ReturnType<System['ePlantation']['block']['create']>, CreateFormType<BlockFormData>>(CREATE_BLOCK_REQUEST, {
  requestFn: System.instance.ePlantation.block.create
})

export const clearStateCreateBlock = createAction(CREATE_BLOCK_CLEAR_STATE)

export const updateBlock = actionThunk<ReturnType<System['ePlantation']['block']['update']>, UpdateFormType<BlockFormData>>(UPDATE_BLOCK_REQUEST, {
  requestFn: System.instance.ePlantation.block.update
})

export const clearStateUpdateBlock = createAction(UPDATE_BLOCK_CLEAR_STATE)

export const deleteBlock = actionThunk<ReturnType<System['ePlantation']['block']['delete']>, DeleteFormType>(DELETE_BLOCK_REQUEST, {
  requestFn: System.instance.ePlantation.block.delete
})

export const clearStateDeleteBlock = createAction(DELETE_BLOCK_CLEAR_STATE)

export const getBlockDetail = actionThunk<ReturnType<System['ePlantation']['block']['detail']>, DetailFormType>(GET_BLOCK_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.block.detail
})

export const getBlockPaging = actionThunk<ReturnType<System['ePlantation']['block']['paging']>, BlockPagingParams>(GET_BLOCK_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.block.paging
})

export const getBlockList = actionThunk<ReturnType<System['ePlantation']['block']['list']>, BlockListParams>(GET_BLOCK_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.block.list
})

export const getBlockListForeman = actionThunk<ReturnType<System['ePlantation']['block']['listForeman']>, BlockListParams>(GET_BLOCK_LISTFOREMAN_REQUEST, {
  requestFn: System.instance.ePlantation.block.listForeman
})

export const exportBlocksCsv = actionThunk<ReturnType<System['ePlantation']['block']['exportCsv']>, BlockExportParams>(EXPORT_BLOCK_REQUEST, {
  requestFn: System.instance.ePlantation.block.exportCsv
})

export const clearStateExportBlocksCsv = createAction(EXPORT_BLOCK_CLEAR_STATE)