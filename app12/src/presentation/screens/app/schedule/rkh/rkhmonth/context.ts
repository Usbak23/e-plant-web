import { RkhPagingParams, RkhType } from '@app/model/Rkh'
import { createTableContext, TableContextType, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'

export type RkhTableContextType = TableContextType<TableState<RkhType['rkh'], Partial<RkhPagingParams>>>
const RkhTableContext = createTableContext<RkhType['rkh'], Partial<RkhPagingParams>>()
export default RkhTableContext