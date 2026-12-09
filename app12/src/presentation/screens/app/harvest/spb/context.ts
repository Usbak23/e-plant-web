import { SPBPagingParams, SPBType } from '@app/model/Spb'
import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'

export type SPBTableContextType = TableContextType<TableState<SPBType, Partial<SPBPagingParams>>>
const SPBTableContext = createTableContext<SPBType, Partial<SPBPagingParams>>()
export default SPBTableContext