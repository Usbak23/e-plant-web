import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'
import {EmployeePagingParams, EmployeeType} from '@app/model/Employee'

export type EmployeeTableContextType = TableContextType<TableState<EmployeeType, Partial<EmployeePagingParams>>>
const EmployeeTableContext = createTableContext<EmployeeType, Partial<EmployeePagingParams>>()
export default EmployeeTableContext
