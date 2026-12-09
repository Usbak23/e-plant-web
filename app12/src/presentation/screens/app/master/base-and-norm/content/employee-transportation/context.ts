import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import { BaseTransportTationContextParams, BaseTransportaionDetail } from '@app/model/BaseAndNorm'

export type BaseTransportationEmployeeType = TableContextType<TableState<BaseTransportaionDetail, Partial<BaseTransportTationContextParams>>>
const BaseTransportationEmployeeContext = createTableContext<BaseTransportaionDetail, Partial<BaseTransportTationContextParams>>()
export default BaseTransportationEmployeeContext