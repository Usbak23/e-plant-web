import { TaxationListType, TaxationPagingParams } from "@app/model/Taxation";
import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table";

export type TaxationTableContextType = TableContextType<TableState<TaxationListType, Partial<TaxationPagingParams>>>
const TaxationTableContext = createTableContext<TaxationListType, Partial<TaxationPagingParams>>()
export default TaxationTableContext