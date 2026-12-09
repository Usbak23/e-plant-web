import { OrganizationPagingParams, OrganizationType } from '@app/model/Organization'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'

export type OrganizationTableContextType = TableContextType<TableState<OrganizationType, Partial<OrganizationPagingParams>>>
const OrganizationTableContext = createTableContext<OrganizationType, Partial<OrganizationPagingParams>>()
export default OrganizationTableContext
