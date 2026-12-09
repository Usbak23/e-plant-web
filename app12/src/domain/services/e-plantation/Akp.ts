import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";
import {
  AkpExportParams,
  AkpFormData,
  AkpListParams,
  AkpPagingParams,
  AkpPaging,
  AkpType,
  AkpLineListParams,
  AkpLinesType
} from "@app/model/Akp";
import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from "@app/presentation/utils/data";
import BaseService from "@domain/services/Base.abstract";

const DOMAIN = Config.ROOT_DOMAIN
export class Akp extends BaseService {
  create = (form: CreateFormType<AkpFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/akp/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<AkpFormData>): StandardSuccessOrError => {
    // const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/akp/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/akp/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<AkpType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/akp/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: AkpPagingParams & ArgsOptions): StandardSuccessOrError<AkpPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/akp/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: AkpLineListParams & ArgsOptions): StandardSuccessOrError<AkpLinesType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/akp/line/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: AkpExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/akp/export', params, args.options?.headers)
  }
}