import { PmaPagingParams, PmaType } from '@app/model/Pma'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type PMATableContextType = TableContextType<TableState<PmaType, Partial<PmaPagingParams>>>
const PMATableContext = createTableContext<PmaType, Partial<PmaPagingParams>>()
export default PMATableContext
