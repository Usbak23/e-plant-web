import { BPBKSPagingParams, BPBKSType } from '@app/model/Bpbks'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type BPBKSTableContextType = TableContextType<TableState<BPBKSType, Partial<BPBKSPagingParams>>>
const BPBKSTableContext = createTableContext<BPBKSType, Partial<BPBKSPagingParams>>()
export default BPBKSTableContext
