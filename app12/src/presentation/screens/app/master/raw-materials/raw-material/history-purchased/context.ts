import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import { RMHistoryPurchasePagingParams, RMHistoryPurchaseType } from '@app/model/RawMaterial'

export type RMHistoryPurchaseTableContextType = TableContextType<TableState<RMHistoryPurchaseType, Partial<RMHistoryPurchasePagingParams>>>
const RMHistoryPurchaseTableContext = createTableContext<RMHistoryPurchaseType, Partial<RMHistoryPurchasePagingParams>>()
export default RMHistoryPurchaseTableContext
