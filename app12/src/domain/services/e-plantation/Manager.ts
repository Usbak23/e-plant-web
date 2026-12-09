import { StandardParam } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";
import { ManagerType } from "@app/model/Manager";
import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from "axios";
import * as _ from 'lodash'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN
export class Manager {
  managers = (args: StandardParam & ArgsOptions): StandardSuccessOrError<ManagerType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/users/list' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }
}