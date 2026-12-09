import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";
import {
  RkhHarvestExportParams,
  RkhHarvestType,
  RkhHarvestFormData,
  RkhHarvestPagingParams,
  RkhHarvestPaging,
} from '@app/model/RkhHarvest'

import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from "@domain/services/Base.abstract";

const DOMAIN = Config.ROOT_DOMAIN
export class RKHHarvest extends BaseService {
  create = (form: CreateFormType<RkhHarvestFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/harvest/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RkhHarvestFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/harvest/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  // delete = (args: DeleteFormType): StandardSuccessOrError => {
  //   return axios.post(DOMAIN + '/api/eplant-server/web/v0/rkh/harvest/delete/' + args.id, {}, {
  //     headers: args.options?.headers
  //   })
  // }

  detail = (args: DetailFormType): StandardSuccessOrError<RkhHarvestType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/harvest/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: RkhHarvestPagingParams & ArgsOptions): StandardSuccessOrError<RkhHarvestPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/rkh/harvest/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: RkhHarvestExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/rkh/harvest/export', params, args.options?.headers)
  }
}