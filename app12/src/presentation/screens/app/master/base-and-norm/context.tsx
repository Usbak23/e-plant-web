import { NormContextParams, NormDetailType } from '@app/model/BaseAndNorm'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type BaseAndNormTableContextType = TableContextType<TableState<NormDetailType, Partial<NormContextParams>>>
const BaseAndNormTableContext = createTableContext<NormDetailType, Partial<NormContextParams>>()
export default BaseAndNormTableContext
