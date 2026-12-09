import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import * as Config from '@root/Config'
import {
  RktExportParams,
  RktFormType,
  RktPaging,
  RktPagingParams,
  RktType,
  RktFormNormaType,
  NormType,
  RktPublishLockType,
  NormItemDetailType,
  NormItemUpdate,
  SummaryParams,
  RktSummaryType,
  RktTypeAll,
  RktDetail, RktApproveForm, NormDetailParams, RktNormDetail
} from '@app/model/Rkt'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import axios from 'axios'
import { ArgsOptions } from '@app/model/ComponentProps'
import * as queryString from 'querystring'
import * as _ from 'lodash'
import BaseService from '../Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Rkt extends BaseService {
  createNorma = (form: CreateFormType<RktFormNormaType>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/norm', form, {
      headers: form.options?.headers
    })
  }

  detailNorma = (args: NormDetailParams & ArgsOptions): StandardSuccessOrError<RktNormDetail> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkt/norm/detail?' + queryString.stringify(stringAble), {
      headers: args?.options?.headers
    })
  }

  itemDetailNorma = (args: RktPublishLockType & ArgsOptions): StandardSuccessOrError<NormItemDetailType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkt/norm/item/detail?' + queryString.stringify(stringAble), {
      headers: args?.options?.headers
    })
  }

  updateItemNorma = (form: RktPublishLockType & ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/norm/item/update?organizationId=' + form.organizationId + `&year=` + form.year, form, {
      headers: form.options?.headers
    })
  }


  create = (form: CreateFormType<RktFormType>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/create', form, {
      headers: form.options?.headers
    })
  }


  publish = (args: RktPublishLockType & ArgsOptions): StandardSuccessOrError => {
    const stringAble = _.omit(args, ['options'])
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/norm/item/approve?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }


  lock = (form: RktPublishLockType & ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/lock', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RktFormType>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/delete/' + args.id, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<RktDetail> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkt/' + args.id, {
      headers: args.options?.headers
    })
  }

  summary = (args: SummaryParams & ArgsOptions): StandardSuccessOrError<RktSummaryType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkt/summary?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  paging = (args: RktPagingParams & ArgsOptions): StandardSuccessOrError<RktPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkt/?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportRktCsv = (args: RktExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/rkt/export', params, args.options?.headers)
  }

  approveRkt = (form: RktApproveForm): StandardSuccessOrError => {
    const filteredForm = _.omit(form, ['options'])
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/approve', filteredForm, {
      headers: form.options?.headers
    })
  }

  rejectRkt = (form: { id: string; notes: string } & ArgsOptions): StandardSuccessOrError => {
    const filteredForm = _.omit(form, ['options'])
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkt/reject', filteredForm, {
      headers: form.options?.headers
    })
  }

  getApprovalHistory = (args: { rktId: string } & ArgsOptions): StandardSuccessOrError => {
    return axios.get(DOMAIN + `/api/eplant-server/web/v0/rkt/approval-history/${args.rktId}`, {
      headers: args.options?.headers
    })
  }

  getPendingApprovals = (args: ArgsOptions): StandardSuccessOrError => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkt/pending-approvals', {
      headers: args.options?.headers
    })
  }
}