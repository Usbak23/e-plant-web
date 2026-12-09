import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";

import {
  RkhTakeCareExportParams,
  RkhTakeCareType,
  RkhTakeCareFormData,
  RkhTakeCarePagingParams,
  RkhTakeCarePaging,
  RkhTakeCareListParams,
  RkhTakeCareListType,
} from '@app/model/RkhTakeCare'

import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from "@domain/services/Base.abstract";

const DOMAIN = Config.ROOT_DOMAIN
export class RkhTakeCare extends BaseService {
  create = (form: CreateFormType<RkhTakeCareFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RkhTakeCareFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<RkhTakeCareType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: RkhTakeCarePagingParams & ArgsOptions): StandardSuccessOrError<RkhTakeCarePaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: RkhTakeCareExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/export', params, args.options?.headers)
  }

  list = (args: RkhTakeCareListParams & ArgsOptions): StandardSuccessOrError<RkhTakeCareListType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/take-care/list' + querystring.stringify(stringAble), {
      headers: args?.options?.headers
    })
  }

}