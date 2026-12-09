import { WagesContextParams, KHLKHTType } from '@app/model/BaseAndNorm'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type WagesTableContextType = TableContextType<TableState<KHLKHTType, Partial<WagesContextParams>>>
const WagesTableContext = createTableContext<KHLKHTType, Partial<WagesContextParams>>()
export default WagesTableContext
