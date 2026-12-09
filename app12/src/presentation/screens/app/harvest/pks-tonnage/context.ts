import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'
import {GardenPKSPagingParams, GardenPKSType} from '@app/model/GardenPKS'

export type GardenPKSTableContextType = TableContextType<TableState<GardenPKSType, Partial<GardenPKSPagingParams>>>
const GardenPKSTableContext = createTableContext<GardenPKSType, Partial<GardenPKSPagingParams>>()
export default GardenPKSTableContext
