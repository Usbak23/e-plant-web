import { Paging, PagingParams } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import { MyStore } from '@domain/redux/store'
import { MaterialTableProps, Query, QueryResult } from '@material-table/core'
import { AsyncThunk } from '@reduxjs/toolkit'
import React from 'react'

// eslint-disable-next-line valid-jsdoc
/**
 * @description
 * Example use
 * const query = createQueryTable<OrganizationType, OrganizationPagingParams>({page: 1, limit: 10}, getOrganizationPaging)
 * or
 * const query = createQueryTable({page: 1, limit: 10}, getOrganizationPaging)
 * @param {args} args
 * @param {AsyncThunk} actionThunk
 */
export function createQueryTable<Row extends object, Params>
  (args: PagingParams & ArgsOptions & Params, actionThunk: AsyncThunk<StandardSuccessOrError<Paging<Row>>, PagingParams & ArgsOptions & Params, any>) {
  return (q: Query<Row>) => new Promise<QueryResult<Row>>(async (resolve, reject) => {
    // const limit = q?.pageSize || args?.limit || 5 old code
    const limit = q?.pageSize || args?.limit || 10
    const page = (q?.page || 0) + 1
    const updatedArgs: PagingParams & ArgsOptions & Params = {
      ...args,
      limit: limit,
      page: page,
    }
    try {
      const limit = updatedArgs?.limit || 10
      const axr = await MyStore.getStore().dispatch(actionThunk(updatedArgs)).unwrap()
      const data = (axr.data?.response?.docs || []).slice(0, limit)

      resolve({
        data: data, // axr.data?.response?.docs || [],
        page: (axr.data?.response?.page || 1) - 1,
        totalCount: axr?.data.response?.totalDocs || 0,
      })
    } catch (e) {
      reject(e)
    }
  })
}

type TableProps<R extends object> = MaterialTableProps<R> & {
  onAllSelected(selected: boolean): void
}

export interface TableState<R extends object, Params = {}> {
  refreshKey: number
  clickedRow?: R,
  selectedRows?: R[],
  table?: TableProps<R>,
  params?: Params
}

export type TableContextType<T> = {
  state: T
  updateContext: (state: T) => void
}

export function createTableContext<RowType extends object, Params = {}>() {
  return React.createContext<TableContextType<TableState<RowType, Params>>>({
    state: { refreshKey: 0 },
    updateContext: (state: TableState<RowType, Params>) => undefined,
  })
}

// eslint-disable-next-line valid-jsdoc
/**
 * @param {myContext} myContext
 * @return function
 */
export const useRefreshTable = <RowType extends object, Params = {}>(myContext: React.Context<TableContextType<TableState<RowType, Params>>>) => {
  const context = React.useContext(myContext)
  const callable = React.useCallback(
    () => {
      const refreshKey = context.state.refreshKey + 1
      setTimeout(() => {
        context.updateContext({
          ...context.state,
          refreshKey: refreshKey,
          // @ts-ignore
          params: {
            ...context.state?.params,
          }
        })
      }, 300)
    },
    [context],
  );
  return callable
}