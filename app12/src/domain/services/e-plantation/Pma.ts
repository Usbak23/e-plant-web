import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  PmaDetailType,
  PmaExportParams,
  PmaFormData,
  PmaListParams,
  PmaPaging,
  PmaPagingParams,
  PmaType
} from '@app/model/Pma'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Pma extends BaseService {
  create = (form: CreateFormType<PmaFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/pma/create', cleanForm, {
      headers: form.options?.headers
    })
  }
  update = (form: UpdateFormType<PmaFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/pma/employee/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/pma/employee/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  deletePmaEmployee = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/pma/employee/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }


  deleteEmployee = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/pma/employee/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }



  detail = (args: DetailFormType): StandardSuccessOrError<PmaDetailType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/pma/' + args.id, {
      headers: args.options?.headers
    })
  }
  paging = (args: PmaPagingParams & ArgsOptions): StandardSuccessOrError<PmaPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/pma/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: PmaListParams & ArgsOptions): StandardSuccessOrError<PmaType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/pma/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: PmaExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/pma/export', params, args.options?.headers)
  }


}

