import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import { AkpPagingParams, AkpType } from '@app/model/Akp'

export type AkpTableContextType = TableContextType<TableState<AkpType, Partial<AkpPagingParams>>>
const AkpTableContext = createTableContext<AkpType, Partial<AkpPagingParams>>()
export default AkpTableContext
