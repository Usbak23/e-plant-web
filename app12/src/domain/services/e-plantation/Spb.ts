import * as Config from '@root/Config'
import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { cleanObject } from "@app/presentation/utils/data";
import { StandardSuccessOrError } from '@app/model/ResponseType'
import BaseService from '@domain/services/Base.abstract'
import { ArgsOptions } from '@app/model/ComponentProps'
import * as querystring from 'querystring'
import omit from 'lodash/omit';
import axios from 'axios'
import { SPBExportParams, SPBFormData, SPBListParams, SPBPaging, SPBPagingParams, SPBType } from '@app/model/Spb';

const DOMAIN = Config.ROOT_DOMAIN
export class SPB extends BaseService {
    create = (form: CreateFormType<SPBFormData>): StandardSuccessOrError => {
        const cleanForm = cleanObject(form)
        return axios.post(DOMAIN + '/api/eplant-server/web/v0/spb/create', cleanForm, {
            headers: form.options?.headers,
        })
    }

    update = (form: UpdateFormType<SPBFormData>): StandardSuccessOrError => {
        const cleanForm = cleanObject(form)
        return axios.put(DOMAIN + '/api/eplant-server/web/v0/spb/update/' + form.id, cleanForm, {
            headers: form.options?.headers
        })
    }

    delete = (args: DeleteFormType): StandardSuccessOrError => {
        return axios.delete(DOMAIN + '/api/eplant-server/web/v0/spb/delete/' + args.id, {
            headers: args.options?.headers
        })
    }

    detail = (args: DetailFormType): StandardSuccessOrError<SPBType> => {
        return axios.get(DOMAIN + '/api/eplant-server/web/v0/spb/detail/' + args.id, {
            headers: args.options?.headers
        })
    }

    paging = (args: SPBPagingParams & ArgsOptions): StandardSuccessOrError<SPBPaging> => {
        const stringAble = omit(args, ['options'])
        return axios.get(DOMAIN + '/api/eplant-server/web/v0/spb/?' + querystring.stringify(stringAble), {
            headers: args.options?.headers
        })
    }

    list = (args: SPBListParams & ArgsOptions): StandardSuccessOrError<SPBType[]> => {
        const stringAble = omit(args, ['options'])
        return axios.get(DOMAIN + `/api/eplant-server/web/v0/spb/list?` + querystring.stringify(stringAble), {
            headers: args.options?.headers
        })
    }

    exportCsv = (args: SPBExportParams): StandardSuccessOrError => {
        const params = omit(args, ['options'])
        return super.download(DOMAIN + '/api/eplant-server/web/v0/spb/export', params, args.options?.headers)
    }

    printSuratJalan = (spbId: string): Promise<ArrayBuffer> => {
        return axios.get(`${DOMAIN}/api/eplant-server/web/v0/spb/${spbId}/surat-jalan`, {
            responseType: 'arraybuffer'
        }).then(response => response.data)
    }
}