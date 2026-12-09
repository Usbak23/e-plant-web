import { RKBPagingParams, RKBType } from '@app/model/RKB'
import { createTableContext, TableContextType, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'

export type RKBTableContextType = TableContextType<TableState<RKBType, Partial<RKBPagingParams>>>
const RKBTableContext = createTableContext<RKBType, Partial<RKBPagingParams>>()
export default RKBTableContext