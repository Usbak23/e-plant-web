import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN
export class SpbLocal {
  create = (form: any): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/spb-local/create', form, {
      headers: form.options?.headers,
    })
  }

  update = (form: any): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/spb-local/update/' + form.id, form, {
      headers: form.options?.headers,
    })
  }

  delete = (args: any): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/spb-local/delete/' + args.id, {}, {
      headers: args.options?.headers,
    })
  }

  list = (args: { divisionId?: string; date?: string; gardenTonnageId?: string; page?: number; limit?: number } & ArgsOptions): StandardSuccessOrError => {
    const params: any = {}
    if (args.divisionId) params.divisionId = args.divisionId
    if (args.date) params.date = args.date
    if (args.gardenTonnageId) params.gardenTonnageId = args.gardenTonnageId
    if (args.page !== undefined) params.page = args.page
    if (args.limit !== undefined) params.limit = args.limit
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/spb-local/?' + querystring.stringify(params), {
      headers: args.options?.headers,
    })
  }

  detail = (args: { id: string } & ArgsOptions): StandardSuccessOrError => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/spb-local/' + args.id, {
      headers: args.options?.headers,
    })
  }
}
