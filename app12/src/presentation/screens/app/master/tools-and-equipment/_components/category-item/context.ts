import { CategoryItemPagingParams, CategoryItemType } from "@app/model/CategoryItem";
import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table";

export type CategoryItemTableContextType = TableContextType<TableState<CategoryItemType, Partial<CategoryItemPagingParams>>>
const CategoryItemTableContext = createTableContext<CategoryItemType, Partial<CategoryItemPagingParams>>()
export default CategoryItemTableContext
