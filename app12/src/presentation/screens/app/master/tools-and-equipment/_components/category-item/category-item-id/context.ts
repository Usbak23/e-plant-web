// import { createTableContext, TableContextType, TableState, } from '@domain/utils/hooks/material-table'
// import { MasterItemList, MasterItemPagingParams } from '@app/model/MasterItem'

// export type MasterItemListTableContextType = TableContextType<TableState<MasterItemList, Partial<MasterItemPagingParams>>>
// const MasterItemListTableContext = createTableContext<MasterItemList, Partial<MasterItemPagingParams>>()
// export default MasterItemListTableContext


import { MasterItemPagingParams, MasterItemType, MasterItemList } from '@app/model/MasterItem'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type MasterItemListTableContextType = TableContextType<TableState<MasterItemList, Partial<MasterItemPagingParams>>>
const MasterItemListTableContext = createTableContext<MasterItemList, Partial<MasterItemPagingParams>>()
export default MasterItemListTableContext