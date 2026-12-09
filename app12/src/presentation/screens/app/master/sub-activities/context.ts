import { SubActivityPagingParams, SubActivityType } from "@app/model/SubActivity";
import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table";

export type SubActivityTableContextType = TableContextType<TableState<SubActivityType, Partial<SubActivityPagingParams>>>
const SubActivityTableContext = createTableContext<SubActivityType, Partial<SubActivityPagingParams>>()
export default SubActivityTableContext
