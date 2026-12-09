import {CensusPagingParams, CensusType} from '@app/model/Census'
import {createTableContext, TableContextType, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import React from 'react'

export type CensusTableContextType = TableContextType<TableState<CensusType, Partial<CensusPagingParams>>>
const CensusTableContext = createTableContext<CensusType, Partial<CensusPagingParams>>()
export default CensusTableContext