import { CostPagingParams, CostType } from "@app/model/Cost";
import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table";

export type CostTableContextType = TableContextType<TableState<CostType, Partial<CostPagingParams>>>
const CostTableContext = createTableContext<CostType, Partial<CostPagingParams>>()
export default CostTableContext
