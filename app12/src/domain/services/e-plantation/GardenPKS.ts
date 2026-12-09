import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  GardenPKSExportParams, GardenPKSFormData,
  GardenPKSFormDataUpload,
  GardenPKSListParams,
  GardenPKSPaging,
  GardenPKSPagingParams,
  GardenPKSType
} from '@app/model/GardenPKS'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class GardenPKS extends BaseService {
  create = (form: CreateFormType<GardenPKSFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<GardenPKSFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  uploadGardenPKS = (form: CreateFormType<GardenPKSFormDataUpload>): StandardSuccessOrError => {
    const formData = {
      divisionId: form.divisionId,
      date: form.date,
      file: form.file
    }
    return super.upload(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/upload/', formData, form.callback || function (chunk: any) { })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<GardenPKSType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: GardenPKSPagingParams & ArgsOptions): StandardSuccessOrError<GardenPKSPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: GardenPKSListParams & ArgsOptions): StandardSuccessOrError<GardenPKSType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportXls = (args: GardenPKSExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/tonnage-pks/export', params, args.options?.headers)
  }
}