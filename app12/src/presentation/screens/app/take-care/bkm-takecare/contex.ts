import { BkmTakeCarePagingParams, BkmTakeCareType } from '@app/model/BkmTakeCare'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type BKMTakeCareTableContextType = TableContextType<TableState<BkmTakeCareType, Partial<BkmTakeCarePagingParams>>>
const BKMTakeCareTableContext = createTableContext<BkmTakeCareType, Partial<BkmTakeCarePagingParams>>()
export default BKMTakeCareTableContext
