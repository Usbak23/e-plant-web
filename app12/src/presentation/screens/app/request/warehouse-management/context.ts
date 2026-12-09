import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import { WarehousePagingParams, WarehouseManagementType } from '@app/model/WarehouseManagement'

export type WarehouseManagementTableContextType = TableContextType<TableState<WarehouseManagementType, Partial<WarehousePagingParams>>>
const WarehouseManagementTableContext = createTableContext<WarehouseManagementType, Partial<WarehousePagingParams>>()
export default WarehouseManagementTableContext