import {DetailFormType, StandardParam, StandardType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {
  ModuleAccess,
  ModuleAccessParam,
  ProvinceType,
  TypeEmployee,
  TypeEmployeeParams, YearRange,
  ForemanType,
  TypeFormanParams,
  TypeWorkstatus,
  TypeEmployeeStatusParams,
  SupervisionType,
  GroupCostType,
  AllLoadType,
  UnitLoadType,
  AllLoadParams,
  UnitLoadParams
} from '@app/model/Master'
import {RESTAPIResponse, StandardSuccessOrError} from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios, {AxiosResponse} from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN
export class Master {
  provinces = (args: StandardParam & ArgsOptions): StandardSuccessOrError<ProvinceType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/provinces?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  typeEmployees = (args: TypeEmployeeParams): StandardSuccessOrError<TypeEmployee[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/type-employee?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  getModules = async (args: ModuleAccessParam): StandardSuccessOrError<ModuleAccess[]> => {
    const stringAble = _.omit(args, ['options'])
    const axrPromise: StandardSuccessOrError<ModuleAccess[]> = axios.get(DOMAIN + '/api/eplant-server/web/v0/master/module?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
    const axr = await axrPromise
    const modulesRaw = axr?.data?.response || []
    const modules = modulesRaw.map((m) => {
      const children = (m?.children || []).map((c) => {
        const c2 = (c?.children || []).map((l) => {
          return {
            ...l,
            createdAt: l?.createdAt ? new Date(l.createdAt) : l?.createdAt,
            updatedAt: l?.updatedAt ? new Date(l.updatedAt) : l?.updatedAt,
          }
        })
        return {
          ...c,
          createdAt: c?.createdAt ? new Date(c.createdAt) : c?.createdAt,
          updatedAt: c?.updatedAt ? new Date(c.updatedAt) : c?.updatedAt,
          children: c2
        }
      })
      return {
        ...m,
        createdAt: m?.createdAt ? new Date(m.createdAt) : m?.createdAt,
        updatedAt: m?.updatedAt ? new Date(m.updatedAt) : m?.updatedAt,
        children: children
      }
    })
    return {
      ...axr,
      data: {
        ...axr.data,
        response: modules,
      }
    }
  }

  getYearRange = async (args: ArgsOptions): StandardSuccessOrError<number[]> => {
    const stringAble = _.omit(args, ['options'])
    try {
      const axrPromise: StandardSuccessOrError<YearRange> = axios.get(DOMAIN + '/api/eplant-server/web/v0/master/range-year' + '?' + querystring.stringify(stringAble), {
        headers: args.options?.headers
      })
      const axr = await axrPromise
      const res = axr.data?.response
      const parsed = _.range(res?.start || 1970, res?.end || 2100)
      return {
        ...axr,
        data: {
          ...axr.data,
          response: parsed,
        }
      }

    } catch (e) { }

    return {
      status: 200,
      data: {
        status: 'ok',
        response: _.range(1970, 20100)
      }
    } as AxiosResponse<RESTAPIResponse<number[]>>
  }

  getUom = (args: ArgsOptions): StandardSuccessOrError<StandardType[]> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/uom', {
      headers: args.options?.headers
    })
  }

  getForeman = (args: TypeFormanParams & ArgsOptions): StandardSuccessOrError<ForemanType[]> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/blocks/foreman' + args.division, {
      headers: args.options?.headers
    })
  }


  getWorkStatus = (args: TypeEmployeeStatusParams & ArgsOptions): StandardSuccessOrError<TypeWorkstatus[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/work-status' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  // for supervision/mandor 
  getSupervisions = (args: StandardParam & ArgsOptions): StandardSuccessOrError<SupervisionType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/supervisions' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  getGroupCost = (args: StandardParam & ArgsOptions): StandardSuccessOrError<GroupCostType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/group-cost' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  getAllLoad = (args: AllLoadParams & ArgsOptions): StandardSuccessOrError<AllLoadType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/loads' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  unitLoad = (args: UnitLoadParams & ArgsOptions): StandardSuccessOrError<UnitLoadType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/master/unit-loads' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

}