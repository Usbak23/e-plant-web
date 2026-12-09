import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from "@app/model/Base"
import {
  RktType,
  RktExportParams,
  RktFormType,
  RktPagingParams,
  RktFormNormaType,
  NormItemUpdate,
  RktPublishLockType,
  RktSummaryType,
  SummaryParams, RktApproveForm, NormDetailParams
} from '@app/model/Rkt'
import {
  CREATE_RKT_CLEAR_STATE,
  CREATE_RKT_REQUEST,
  DELETE_RKT_CLEAR_STATE,
  DELETE_RKT_REQUEST,
  EXPORT_RKT_CLEAR_STATE,
  EXPORT_RKT_REQUEST,
  GET_RKT_DETAIL_REQUEST,
  GET_RKT_PAGING_REQUEST,
  UPDATE_RKT_CLEAR_STATE,
  UPDATE_RKT_REQUEST,
  POST_RKT_LOCK_REQUEST,
  POST_RKT_PUBLIST_REQUEST,
  CREATE_NORM_RKT_REQUEST,
  GET_NORM_RKT_DETAIL_REQUEST,
  CREATE_NORM_RKT_CLEAR_STATE,
  GET_ITEM_NORM_RKT_DETAIL_REQUEST,
  UPDATE_ITEM_NORM_REQUEST,
  UPDATE_ITEM_NORM_CLEAR_STATE,
  GET_RKT_SUMMARY_REQUEST,
  PUBLISH_ITEM_CLEAR_STATE,
  APPROVE_RKT_REQ,
  APPROVE_RKT_CLEAR_STATE,
  CLEAR_STATE_NOROM_DETAIL, CLEAR_STATE_RKT_DETAIL
} from '@domain/redux/e-plantation/rkt/constants'
import { actionThunk } from "@domain/redux/utils/action"
import { System } from "@domain/services/System"
import { createAction } from "@reduxjs/toolkit"
import { Rkt } from '@domain/services/e-plantation/Rkt'

export const createNorma = actionThunk<ReturnType<System['ePlantation']['rkt']['createNorma']>, CreateFormType<RktFormNormaType>>(CREATE_NORM_RKT_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.createNorma
})

export const clearStateCreateNorma = createAction(CREATE_NORM_RKT_CLEAR_STATE)

export const detailNorma = actionThunk<ReturnType<System['ePlantation']['rkt']['detailNorma']>, NormDetailParams>(GET_NORM_RKT_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.detailNorma
})

export const itemDetailNorma = actionThunk<ReturnType<System['ePlantation']['rkt']['itemDetailNorma']>, RktPublishLockType>(GET_ITEM_NORM_RKT_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.itemDetailNorma
})

export const updateItemNorma = actionThunk<ReturnType<System['ePlantation']['rkt']['updateItemNorma']>, RktPublishLockType>(UPDATE_ITEM_NORM_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.updateItemNorma
})

export const clearStateUpdateItemNorma = createAction(UPDATE_ITEM_NORM_CLEAR_STATE)

export const publish = actionThunk<ReturnType<System['ePlantation']['rkt']['publish']>, RktPublishLockType>(POST_RKT_PUBLIST_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.publish
})

export const clearStatePublish = createAction(PUBLISH_ITEM_CLEAR_STATE)

export const lock = actionThunk<ReturnType<System['ePlantation']['rkt']['lock']>, RktPublishLockType>(POST_RKT_LOCK_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.lock
})

export const createRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['create']>, CreateFormType<RktFormType>>(CREATE_RKT_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.create
})

export const clearStateCreateRkt = createAction(CREATE_RKT_CLEAR_STATE)

export const updateRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['update']>, UpdateFormType<RktFormType>>(UPDATE_RKT_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.update
})

export const clearStateUpdateRkt = createAction(UPDATE_RKT_CLEAR_STATE)

export const deleteRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['delete']>, DeleteFormType>(DELETE_RKT_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.delete
})

export const clearStateDeleteRkt = createAction(DELETE_RKT_CLEAR_STATE)

export const getdetailRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['detail']>, DetailFormType>(GET_RKT_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.detail
})

export const getSummaryRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['summary']>, SummaryParams>(GET_RKT_SUMMARY_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.summary
})

export const getRktPaging = actionThunk<ReturnType<System['ePlantation']['rkt']['paging']>, RktPagingParams>(GET_RKT_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.paging
})

export const exportRktCsv = actionThunk<ReturnType<System['ePlantation']['rkt']['exportRktCsv']>, RktExportParams>(EXPORT_RKT_REQUEST, {
  requestFn: System.instance.ePlantation.rkt.exportRktCsv
})


export const clearStateExportRktCsv = createAction(EXPORT_RKT_CLEAR_STATE)
// Rkt['approveRkt']
export const approveRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['approveRkt']>, RktApproveForm>(APPROVE_RKT_REQ, {
  requestFn: System.instance.ePlantation.rkt.approveRkt
})

export const clearStateApproveRkt = createAction(APPROVE_RKT_CLEAR_STATE)

export const rejectRkt = actionThunk<ReturnType<System['ePlantation']['rkt']['rejectRkt']>, { id: string; notes: string }>('REJECT_RKT_REQ', {
  requestFn: System.instance.ePlantation.rkt.rejectRkt
})

export const clearStateRejectRkt = createAction('REJECT_RKT_CLEAR_STATE')

export const getApprovalHistory = actionThunk<ReturnType<System['ePlantation']['rkt']['getApprovalHistory']>, { rktId: string }>('GET_APPROVAL_HISTORY_REQUEST', {
  requestFn: System.instance.ePlantation.rkt.getApprovalHistory
})

export const getPendingApprovals = actionThunk<ReturnType<System['ePlantation']['rkt']['getPendingApprovals']>, {}>('GET_PENDING_APPROVALS_REQUEST', {
  requestFn: System.instance.ePlantation.rkt.getPendingApprovals
})

export const clearStateNormDetail = createAction(CLEAR_STATE_NOROM_DETAIL)
export const clearStateRktDetail = createAction(CLEAR_STATE_RKT_DETAIL)

