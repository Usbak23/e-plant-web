import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import * as Config from '@root/Config'
import { RoleFormData, RolePagingParams, RoleType, RolePaging } from '@app/model/Role'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import axios from 'axios'
import { ArgsOptions } from '@app/model/ComponentProps'
import * as queryString from 'querystring'
import * as _ from 'lodash'

const DOMAIN = Config.ROOT_DOMAIN
export class Role {
  create = (form: CreateFormType<RoleFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/roles/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RoleFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/roles/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/roles/delete/' + args.id, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<RoleType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/roles/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: RolePagingParams & ArgsOptions): StandardSuccessOrError<RolePaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/roles/?' + queryString.stringify(stringAble), {
      headers: args.options?.headers
    })
  }
}