import { RkhTakeCarePagingParams, RkhTakeCareType } from '@app/model/RkhTakeCare'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type RKHTakeCareTableContextType = TableContextType<TableState<RkhTakeCareType, Partial<RkhTakeCarePagingParams>>>
const RKHTakeCareTableContext = createTableContext<RkhTakeCareType, Partial<RkhTakeCarePagingParams>>()
export default RKHTakeCareTableContext