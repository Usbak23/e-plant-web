import { DivisionPagingParams, DivisionType } from '@app/model/Division'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type DivisionTableContextType = TableContextType<TableState<DivisionType, Partial<DivisionPagingParams>>>
const DivisionTableContext = createTableContext<DivisionType, Partial<DivisionPagingParams>>()
export default DivisionTableContext