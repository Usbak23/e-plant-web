import { MasterItemPagingParams, MasterItemType } from '@app/model/MasterItem'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type MasterItemTableContextType = TableContextType<TableState<MasterItemType, Partial<MasterItemPagingParams>>>
const MasterItemTableContext = createTableContext<MasterItemType, Partial<MasterItemPagingParams>>()
export default MasterItemTableContext