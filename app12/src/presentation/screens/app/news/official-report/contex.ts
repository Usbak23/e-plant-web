import { OfficialReportPagingParams, OfficialReportType } from '@app/model/OfficialReport'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type OfficialReportTableContextType = TableContextType<TableState<OfficialReportType, Partial<OfficialReportPagingParams>>>
const OfficialReportTableContext = createTableContext<OfficialReportType, Partial<OfficialReportPagingParams>>()
export default OfficialReportTableContext
