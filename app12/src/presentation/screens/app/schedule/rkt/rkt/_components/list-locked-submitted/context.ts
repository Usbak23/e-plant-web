import { RktPagingParams, RktType } from '@app/model/Rkt'
import { createTableContext, TableContextType, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'

export type RktTableContextType = TableContextType<TableState<RktType, Partial<RktPagingParams>>>
const RktTableContext = createTableContext<RktType, Partial<RktPagingParams>>()
export default RktTableContext