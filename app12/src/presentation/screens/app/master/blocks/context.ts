import {BlockPagingParams, BlockType} from '@app/model/Block'
import { createTableContext, TableContextType, TableState, useRefreshTable } from "@domain/utils/hooks/material-table";

export type BlockTableContextType = TableContextType<TableState<BlockType, Partial<BlockPagingParams>>>
const BlockTableContext = createTableContext<BlockType, Partial<BlockPagingParams>>()
export default BlockTableContext