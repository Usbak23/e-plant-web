import { BkmPagingParams, BkmType } from '@app/model/Bkm'
import { createTableContext, TableContextType, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'

export type BkmTableContextType = TableContextType<TableState<BkmType, Partial<BkmPagingParams>>>
const BkmTableContext = createTableContext<BkmType, Partial<BkmPagingParams>>()
export default BkmTableContext
