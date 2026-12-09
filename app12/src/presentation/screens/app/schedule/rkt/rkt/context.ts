import {RktPagingParams, RktType} from '@app/model/Rkt'
import {createTableContext, TableContextType, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'

export type RKTTableContextType = TableContextType<TableState<RktType, Partial<RktPagingParams>>>
const RKTTableContext = createTableContext<RktType, Partial<RktPagingParams>>()
export default RKTTableContext
