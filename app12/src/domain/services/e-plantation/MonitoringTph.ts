import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN
export class MonitoringTph {
  /**
   * List TPH with remaining janjang. Filter by month/year, or by dateFrom/dateTo (YYYY-MM-DD)
   * to span a month boundary.
   */
  list = (args: { divisionId: string; month?: string; year?: string; dateFrom?: string; dateTo?: string; page?: number; limit?: number } & ArgsOptions): StandardSuccessOrError => {
    const params: any = { divisionId: args.divisionId }
    if (args.dateFrom && args.dateTo) {
      params.dateFrom = args.dateFrom
      params.dateTo = args.dateTo
    } else {
      params.month = args.month
      params.year = args.year
    }
    if (args.page !== undefined) params.page = args.page
    if (args.limit !== undefined) params.limit = args.limit
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/monitoring-tph/?' + querystring.stringify(params), {
      headers: args.options?.headers,
    })
  }

  summary = (args: { divisionId: string; month: string; year: string } & ArgsOptions): StandardSuccessOrError => {
    const params = { divisionId: args.divisionId, month: args.month, year: args.year }
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/monitoring-tph/summary?' + querystring.stringify(params), {
      headers: args.options?.headers,
    })
  }
}
