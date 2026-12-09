import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  BkmExportParams,
  BkmFormData,
  BkmListParams,
  BkmPaging,
  BkmPagingParams,
  BkmType
} from '@app/model/Bkm'

import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class BKM extends BaseService {
  create = (form: CreateFormType<BkmFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<BkmFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm/employee/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  deleteEmployeeBkm = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm/employee/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<BkmType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bkm/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: BkmPagingParams & ArgsOptions): StandardSuccessOrError<BkmPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bkm/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: BkmListParams & ArgsOptions): StandardSuccessOrError<BkmType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bkm/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: BkmExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/bkm/export', params, args.options?.headers)
  }

}