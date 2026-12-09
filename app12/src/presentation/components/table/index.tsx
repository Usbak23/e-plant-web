import tableIcons from '@components/table-icons'
import { createTableContext, TableContextType, TableState } from '@domain/utils/hooks/material-table'
import MaterialTable, { MaterialTableProps, MTableBodyRow, MTableBody } from '@material-table/core'
import * as _ from 'lodash'
import React from 'react'

export type TableProps<Row extends object, Params = {}> = Omit<MaterialTableProps<Row>, 'icons'> & { Context: React.Context<TableContextType<TableState<Row, Params>>> }
const TableComponentListener = <Row extends object, Params>(
  props: TableProps<Row, Params>,
  ref: React.ForwardedRef<any>
) => {
  const context = React.useContext(props.Context)
  const { onPageChange, data, options, ...nextProps } = props;
  const [winReady, setWinReady] = React.useState(false)

  const tableRef = React.useRef()

  React.useEffect(() => {
    setWinReady(true)
  }, [])

  React.useEffect(() => {
    if (winReady) {
      context.updateContext({
        ...context.state,
        table: tableRef?.current,
      })
    }
  }, [winReady])

  if (!winReady) return <div />

  const isQuery = _.isFunction(props.data)

  return (
    <MaterialTable
      key={context.state.refreshKey}
      {...props}
      options={{
        ...options,
        // pageSize: options?.pageSize || 5, old code
        pageSize: options?.pageSize || 10,
        // pageSizeOptions: options?.pageSizeOptions || [5, 10, 15, 20],
        pageSizeOptions: options?.pageSizeOptions || [10, 20, 30],
        headerStyle: {
          ...options?.headerStyle,
          display: 'none'
        },
      }}
      icons={tableIcons}
      ref={ref}
      tableRef={tableRef}
      components={{
        ...props.components,
        Container: (props) => <div>{props.children}</div>,
        Toolbar: (props) => null,
        Row: (props, index) => {
          return <MTableBodyRow id={'arvis-mtrow-' + props?.index} {...props} />
        }
      }}
      columns={[
        ...props?.columns,
      ].map((column, index) => ({
        ...column,
        id: 'arvis-column-' + index,
        cellStyle: {
          paddingLeft: 0,
          paddingRight: 0,
          paddingTop: 10,
          paddingBottom: 10,
          border: '0px solid #fff'
        }
      }))}
    />
  )
}

const Table = React.forwardRef(TableComponentListener) as <Row extends object, Params>(
  props: TableProps<Row, Params> & { ref?: React.ForwardedRef<any> }
) => ReturnType<typeof TableComponentListener>

export default Table
