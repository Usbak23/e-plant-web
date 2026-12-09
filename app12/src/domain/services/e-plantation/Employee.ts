import {CreateFormType, DeleteFormType, DetailFormType, DetailUserFormType, UnboxPromise, UpdateFormType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {
  EmployeeExportParams,
  EmployeeFormData,
  EmployeeListParams,
  EmployeePaging,
  EmployeePagingParams,
  EmployeeType,
  EmployeeListCostParams,
  EmployeeListCostType
} from '@app/model/Employee'
import {StandardSuccessOrError} from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Employee extends BaseService {
  create = (form: CreateFormType<EmployeeFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/users/create', form, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<EmployeeFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/users/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/users/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailUserFormType): StandardSuccessOrError<EmployeeType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/users/' + args.userId, {
      headers: args.options?.headers
    })
  }

  paging = async (args: EmployeePagingParams & ArgsOptions): StandardSuccessOrError<EmployeePaging> => {
    const stringAble = _.omit(args, ['options']) as EmployeePagingParams
    const response: UnboxPromise<StandardSuccessOrError<EmployeePaging>> = await axios.get(DOMAIN + '/api/eplant-server/web/v0/users/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
    return response
  }

  list = (args: EmployeeListParams & ArgsOptions): StandardSuccessOrError<EmployeeType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/users/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  listCostEmployee = (args: EmployeeListCostParams & ArgsOptions): StandardSuccessOrError<EmployeeListCostType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/users/cost/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: EmployeeExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/users/export', params, args.options?.headers)
    // 'https://eplant.arvis-engineering.net/api/eplant-server/web/v0/users/export?sort=name%3Aasc
  }

}