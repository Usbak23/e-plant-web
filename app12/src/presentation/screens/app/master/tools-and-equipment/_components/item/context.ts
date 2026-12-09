import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table";
import { ItemPagingParams, ItemType } from "@app/model/Item";

export type ItemTableContextType = TableContextType<TableState<ItemType, Partial<ItemPagingParams>>>
const ItemTableContext = createTableContext<ItemType, Partial<ItemPagingParams>>()
export default ItemTableContext
