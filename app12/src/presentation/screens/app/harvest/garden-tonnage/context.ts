import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'
import {GardenTonnagePagingParams, GardenTonnageType} from '@app/model/GardenTonnage'

export type GardenTonnageTableContextType = TableContextType<TableState<GardenTonnageType, Partial<GardenTonnagePagingParams>>>
const GardenTonnageTableContext = createTableContext<GardenTonnageType, Partial<GardenTonnagePagingParams>>()
export default GardenTonnageTableContext
