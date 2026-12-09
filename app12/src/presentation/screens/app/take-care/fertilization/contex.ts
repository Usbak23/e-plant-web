import { FertilizationPagingParams, FertilizationType } from '@app/model/Fertilization'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type FertilizationTableContextType = TableContextType<TableState<FertilizationType, Partial<FertilizationPagingParams>>>
const FertilizationTableContext = createTableContext<FertilizationType, Partial<FertilizationPagingParams>>()
export default FertilizationTableContext
