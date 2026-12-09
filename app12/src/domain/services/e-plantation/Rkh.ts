import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType, DetailRKhFormType } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";
import {
  RkhExportParams,
  RkhExportDetailParams,
  RkhType,
  RkhFormData,
  RkhPagingParams,
  RkhPaging,
  RkhBlockListParams,
  RkhBlockList,
  RkhNormSubActivity,
  RkhListNormSubActivity
} from '@app/model/Rkh'

import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from "@domain/services/Base.abstract";

const DOMAIN = Config.ROOT_DOMAIN
export class Rkh extends BaseService {
  create = (form: CreateFormType<RkhFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RkhFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<RkhType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/' + args.id, {
      headers: args.options?.headers
    })
  }

  list = (args: RkhBlockListParams & ArgsOptions): StandardSuccessOrError<RkhBlockList[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/block/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  paging = (args: RkhPagingParams & ArgsOptions): StandardSuccessOrError<RkhPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: RkhExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/rkh/export', params, args.options?.headers)
  }

  exportDetailCsv = (args: RkhExportDetailParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/rkh/export/' + args.id)
  }

  listNormSubActivity = (args: RkhNormSubActivity & ArgsOptions): StandardSuccessOrError<RkhListNormSubActivity[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/norm/sub-activity?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }
}