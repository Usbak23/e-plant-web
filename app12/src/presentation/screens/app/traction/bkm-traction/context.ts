import {ItemCheckupPagingParams, ItemCheckupType} from '@app/model/ItemCheckup'
import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'

export type ItemCheckupTableContextType = TableContextType<TableState<ItemCheckupType, Partial<ItemCheckupPagingParams>>>
const ItemCheckupTableContext = createTableContext<ItemCheckupType, Partial<ItemCheckupPagingParams>>()
export default ItemCheckupTableContext