import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table"
import { ItemMaintenancePagingParams, ItemMaintenanceType } from "@app/model/Maintenance"

export type ItemMaintenanceTableContextType = TableContextType<TableState<ItemMaintenanceType, Partial<ItemMaintenancePagingParams>>>
const ItemMaintenanceTableContext = createTableContext<ItemMaintenanceType, Partial<ItemMaintenancePagingParams>>()
export default ItemMaintenanceTableContext