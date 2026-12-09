import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import { RMHistoryAcceptancePagingParams, RMHistoryAcceptanceType } from '@app/model/RawMaterial'

export type RMHistoryAcceptanceTableContextType = TableContextType<TableState<RMHistoryAcceptanceType, Partial<RMHistoryAcceptancePagingParams>>>
const RMHistoryAcceptanceTableContext = createTableContext<RMHistoryAcceptanceType, Partial<RMHistoryAcceptancePagingParams>>()
export default RMHistoryAcceptanceTableContext
