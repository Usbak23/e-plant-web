import {ArgsOptions} from "@app/model/ComponentProps"
import {StandardSuccessOrError} from "@app/model/ResponseType"
import BaseService from "@domain/services/Base.abstract"
import axios from "axios"
import * as Config from '@root/Config'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from "@app/model/Base"
import {cleanObject} from "@app/presentation/utils/data"
import {ItemMaintenanceFormData, ItemMaintenancePagingParams, ItemMaintenanceParams, ItemMaintenanceType} from "@app/model/Maintenance"
import omit from 'lodash/omit';


const DOMAIN = Config.ROOT_DOMAIN

export class ItemMaintainance extends BaseService {
  paging = (args: ItemMaintenancePagingParams & ArgsOptions): StandardSuccessOrError<ItemMaintenancePagingParams> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/item-maintenance/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  create = (form: CreateFormType<ItemMaintenanceFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/item-maintenance/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<ItemMaintenanceFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.put(DOMAIN + '/api/eplant-server/web/v0/item-maintenance/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.delete(DOMAIN + '/api/eplant-server/web/v0/item-maintenance/delete/' + args.id, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<ItemMaintenanceType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/item-maintenance/' + args.id, {
      headers: args.options?.headers
    })
  }

  export = (args: ItemMaintenanceParams): StandardSuccessOrError => {
    const params = omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/item-maintenance/export', params, args.options?.headers)
  }
}