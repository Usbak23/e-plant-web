import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'
import {TPHPagingParams, TPHType} from '@app/model/TPH'

export type TPHTableContextType = TableContextType<TableState<TPHType, Partial<TPHPagingParams>>>
const TPHTableContext = createTableContext<TPHType, Partial<TPHPagingParams>>()
export default TPHTableContext
