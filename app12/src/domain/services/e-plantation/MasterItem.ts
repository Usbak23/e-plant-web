import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from "@app/model/Base";
import {ArgsOptions} from "@app/model/ComponentProps";
import {
  MasterItemExportParams,
  MasterItemPagingParams,
  MasterItemPaging,
  MasterItemType,
  MasterItemFormData,
  MasterItemListParams,
  MasterItemList
} from "@app/model/MasterItem"

import {StandardSuccessOrError} from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {cleanObject} from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'
const DOMAIN = Config.ROOT_DOMAIN

export class MasterItem extends BaseService {
  create = (form: CreateFormType<MasterItemFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/master-items/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<MasterItemFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/master-items/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/master-items/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<MasterItemType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master-items/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: MasterItemPagingParams & ArgsOptions): StandardSuccessOrError<MasterItemPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master-items/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: MasterItemListParams & ArgsOptions): StandardSuccessOrError<MasterItemType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master-items/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: MasterItemExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/master-items/export', params, args.options?.headers)
  }

  downloadTemplate = (args?: ArgsOptions): StandardSuccessOrError => {
    return super.download(DOMAIN + '/api/eplant-server/web/v0/master-items/download-template', {}, args?.options?.headers)
  }

  import = (file: File, args?: ArgsOptions): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('file', file)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/master-items/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...args?.options?.headers
      }
    })
  }

}