import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'
import { WarehouseApproveFormData, WarehouseBPUFormData, WarehouseManagementType, WarehousePaging, WarehousePagingParams } from '@app/model/WarehouseManagement'

const DOMAIN = Config.ROOT_DOMAIN
export class WarehouseManagement extends BaseService {
  createApprove = (form: CreateFormType<WarehouseApproveFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/management-warehouse/approve', form, {
      headers: form.options?.headers,
    })
  }

  createBPU = (form: CreateFormType<WarehouseBPUFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/management-warehouse/bpu', cleanForm, {
      headers: form.options?.headers
    })
  }

  paging = (args: WarehousePagingParams & ArgsOptions): StandardSuccessOrError<WarehousePaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/management-warehouse/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<WarehouseManagementType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/management-warehouse/' + args.id, {
      headers: args.options?.headers
    })
  }

}