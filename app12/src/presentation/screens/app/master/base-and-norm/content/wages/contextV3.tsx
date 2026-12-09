import {WagesV3ContextParams, BaseEmployeeWagesThirdVersionDetailType} from "@app/model/BaseAndNorm";
import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'

export type WagesTableContextThirdVersionType = TableContextType<TableState<BaseEmployeeWagesThirdVersionDetailType, Partial<WagesV3ContextParams>>>
const WagesTableContextThirdVersion = createTableContext<BaseEmployeeWagesThirdVersionDetailType, Partial<WagesV3ContextParams>>()
export default WagesTableContextThirdVersion