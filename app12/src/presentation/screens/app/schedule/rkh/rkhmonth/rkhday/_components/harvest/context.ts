import { RkhHarvestPagingParams, RkhHarvestType, RkhHarvestListType } from "@app/model/RkhHarvest";
import { createTableContext, TableContextType, TableState } from "@domain/utils/hooks/material-table";

export type RKHHarvestTableContextType = TableContextType<TableState<RkhHarvestListType, Partial<RkhHarvestPagingParams>>>
const RKHHarvestTableContext = createTableContext<RkhHarvestListType, Partial<RkhHarvestPagingParams>>()
export default RKHHarvestTableContext
