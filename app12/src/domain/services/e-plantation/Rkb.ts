import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import * as Config from '@root/Config'
import {
  RKBPagingParams,
  RKBDetailType,
  RKBFormData,
  RKBExportParams,
  RKBType,
  RKBDetailParam,
  RKBSummaryParams
} from '@app/model/RKB'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import axios from 'axios'
import { ArgsOptions } from '@app/model/ComponentProps'
import * as queryString from 'querystring'
import * as _ from 'lodash'
import BaseService from '../Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class RKB extends BaseService {

  create = (form: CreateFormType<RKBFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkb/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RKBFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkb/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: RKBDetailParam & ArgsOptions): StandardSuccessOrError => {
    const stringAble = _.omit(args, ['options'])
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkb/delete/?' + queryString.stringify(stringAble), {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: RKBDetailParam & ArgsOptions): StandardSuccessOrError<RKBDetailType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkb/detail/?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  paging = (args: RKBPagingParams & ArgsOptions): StandardSuccessOrError<RKBType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkb/?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  summary = (args: RKBSummaryParams & ArgsOptions): StandardSuccessOrError<RKBType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkb/summary/?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportRKBXls = (args: RKBExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/rkb/export/', params, args.options?.headers)
  }
}