import { MyRequestPagingParams, MyRequestType } from '@app/model/MyRequest'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type MyRequestTableContextType = TableContextType<TableState<MyRequestType, Partial<MyRequestPagingParams>>>
const MyRequestTableContext = createTableContext<MyRequestType, Partial<MyRequestPagingParams>>()
export default MyRequestTableContext
