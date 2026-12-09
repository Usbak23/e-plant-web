import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import { RawMaterialPagingParams, RawMaterialType } from '@app/model/RawMaterial'

export type RawMaterialTableContextType = TableContextType<TableState<RawMaterialType, Partial<RawMaterialPagingParams>>>
const RawMaterialTableContext = createTableContext<RawMaterialType, Partial<RawMaterialPagingParams>>()
export default RawMaterialTableContext
