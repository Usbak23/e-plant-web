import { createTableContext, TableContextType, TableState, } from '@domain/utils/hooks/material-table'
import { AkpLinePagingParams, AkpLinesType } from '@app/model/Akp'

export type AkpLineTableContextType = TableContextType<TableState<AkpLinesType, Partial<AkpLinePagingParams>>>
const AkpLineTableContext = createTableContext<AkpLinesType, Partial<AkpLinePagingParams>>()
export default AkpLineTableContext