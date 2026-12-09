import {createTableContext, TableContextType, TableState} from '@domain/utils/hooks/material-table'
import {RolePagingParams, RoleType} from '@app/model/Role'
import React from 'react'

export type RoleTableContextType = TableContextType<TableState<RoleType, Partial<RolePagingParams>>>
const RoleTableContext = createTableContext<RoleType, Partial<RolePagingParams>>()
export default RoleTableContext
