import { WageDeductionContextParams, KHLKHTType } from '@app/model/BaseAndNorm'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type WageDeductionTableContextType = TableContextType<TableState<KHLKHTType, Partial<WageDeductionContextParams>>>
const WageDeductionTableContext = createTableContext<KHLKHTType, Partial<WageDeductionContextParams>>()
export default WageDeductionTableContext
