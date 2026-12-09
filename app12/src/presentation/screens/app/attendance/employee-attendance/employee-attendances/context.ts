import { AttendancePagingParams, AttendanceType } from '@app/model/Attendance'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type AttendanceTableContextType = TableContextType<TableState<AttendanceType, Partial<AttendancePagingParams>>>
const AttendanceTableContext = createTableContext<AttendanceType, Partial<AttendancePagingParams>>()
export default AttendanceTableContext
