import {
  CreateFormType,
  DeleteFormType,
  DetailFormType,
  UpdateFormType,
} from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'
import {
  BaseAndNormParams,
  BaseEmployeeWagesDeductionFormData,
  BaseEmployeeWagesDeductionType,
  BaseEmployeeWagesFormCreateThirdVersionType,
  BaseEmployeeWagesFormData,
  BaseEmployeeWagesThirdVersionDetailType,
  BaseEmployeeWagesType,
  BaseTransportaionDetail,
  BaseTransportaionDetailParams,
  BaseTransportaionFormData,
  BaseTransportationList,
  NormDetailType,
  NormFormData,
  NormItemFormData,
  NormItemType,
  NormMaterialFormData,
  NormMaterialType,
  NormSubActivityFormData,
  NormSubActivityType,
} from '@app/model/BaseAndNorm'

const DOMAIN = Config.ROOT_DOMAIN
export class BaseAndNorm extends BaseService {
  createNorm = (form: CreateFormType<NormFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/general',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  detailNorm = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<NormDetailType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/norm/general/detail/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  createNormSubActivity = (
    form: CreateFormType<NormSubActivityFormData>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/sub-activity/create/',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  updateNormSubActivity = (
    form: UpdateFormType<NormSubActivityFormData>
  ): StandardSuccessOrError => {
    // const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/sub-activity/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  deleteNormSubActivity = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/sub-activity/delete/' + args.id,
      {},
      {
        headers: args.options?.headers,
      }
    )
  }

  listNormSubActivity = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<NormSubActivityType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/norm/sub-activity/list/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  createNormMaterial = (
    form: CreateFormType<NormMaterialFormData>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/material/create/',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  updateNormMaterial = (
    form: UpdateFormType<NormMaterialFormData>
  ): StandardSuccessOrError => {
    // const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/material/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  deleteNormMaterial = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/material/delete/' + args.id,
      {},
      {
        headers: args.options?.headers,
      }
    )
  }

  listNormMaterial = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<NormMaterialType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/norm/material/list/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  createNormItem = (
    form: CreateFormType<NormItemFormData>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/item/create/',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  updateNormItem = (
    form: UpdateFormType<NormItemFormData>
  ): StandardSuccessOrError => {
    // const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/item/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  deleteNormItem = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/norm/item/delete/' + args.id,
      {},
      {
        headers: args.options?.headers,
      }
    )
  }

  listNormItem = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<NormItemType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/norm/item/list/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  createBaseEmployeeWages = (
    form: CreateFormType<BaseEmployeeWagesFormCreateThirdVersionType>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/base/employee-wages',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  // This include adjustmet in phase 3.
  createBaseEmployeeWagesPhase3 = (
    form: CreateFormType<BaseEmployeeWagesFormCreateThirdVersionType>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/base/employee-wages',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  detailBaseEmployeeWages = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<BaseEmployeeWagesThirdVersionDetailType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/base/employee-wages/detail/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }
  createBaseEmployeeWagesDeduction = (
    form: CreateFormType<BaseEmployeeWagesDeductionFormData>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/base/employee-wage-deduction',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  detailBaseEmployeeWagesDeduction = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<BaseEmployeeWagesDeductionType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/base/employee-wage-deduction/detail/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  createBaseEmployeeTransportation = (
    form: CreateFormType<BaseTransportaionFormData>
  ): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/base/transportation/create',
      cleanForm,
      {
        headers: form.options?.headers,
      }
    )
  }

  detailBaseEmployeeTransportation = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<BaseTransportaionDetail> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/base/transportation/detail/?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  listTransportation = (
    args: BaseAndNormParams & ArgsOptions
  ): StandardSuccessOrError<BaseTransportationList> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
        '/api/eplant-server/web/v0/base/transportation/list?' +
        querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  updateTransportaion = (
    form: UpdateFormType<BaseTransportaionFormData>
  ): StandardSuccessOrError => {
    // const cleanForm = cleanObject(form)
    return axios.post(
      DOMAIN +
        '/api/eplant-server/web/v0/base/transportation/update/' +
        form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  deleteTransportation = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(
      DOMAIN +
        '/api/eplant-server/web/v0/base/transportation/delete/' +
        args.id,
      {},
      {
        headers: args?.options?.headers,
      }
    )
  }
}
