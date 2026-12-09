import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  BkmTakeCareType,
  BkmTakeCareFormEditData,
  BkmTakeCareFormData,
  DocsRespBkmType,
  BkmTakeCareExportParams,
  BkmTakeCarePagingParams,
  BkmTakeCarePaging,
} from '@app/model/BkmTakeCare'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class BKMTakeCare extends BaseService {

  create = (form: CreateFormType<BkmTakeCareFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm-takecare/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<BkmTakeCareFormEditData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm-takecare/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bkm-takecare/employee/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<DocsRespBkmType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bkm-takecare/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: BkmTakeCarePagingParams & ArgsOptions): StandardSuccessOrError<BkmTakeCarePaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bkm-takecare/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: BkmTakeCareExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/bkm-takecare/export', params, args.options?.headers)
  }
}