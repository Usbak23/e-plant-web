import {ArgsOptions} from "@app/model/ComponentProps"
import {ItemPagingParams} from "@app/model/Item"
import {StandardSuccessOrError} from "@app/model/ResponseType"
import BaseService from "@domain/services/Base.abstract"
import axios from "axios"
import * as Config from '@root/Config'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from "@app/model/Base"
import {cleanObject} from "@app/presentation/utils/data"
import {ItemCheckupFormData, ItemCheckupType, ItemCheckupPaging, ItemCheckupPagingParams, ItemCheckupParams} from "@app/model/ItemCheckup"

const DOMAIN = Config.ROOT_DOMAIN

export class ItemCheckup extends BaseService {
  paging = (args: ItemCheckupPagingParams & ArgsOptions): StandardSuccessOrError<ItemCheckupType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/item-checkup/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  create = (form: CreateFormType<ItemCheckupFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/item-checkup/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<ItemCheckupFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.put(DOMAIN + '/api/eplant-server/web/v0/item-checkup/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.delete(DOMAIN + '/api/eplant-server/web/v0/item-checkup/delete/' + args.id, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<ItemCheckupType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/item-checkup/' + args.id, {
      headers: args.options?.headers
    })
  }


  exportCsv = (args: ItemCheckupParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/item-checkup/export', params, args.options?.headers)
  }

}