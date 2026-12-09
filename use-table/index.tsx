import React from 'react'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'

export default function useTable(records: any, headCells: any) {

  const TabelContainer = (props: any) => (
    <Table >
      {props.children}
    </Table>
  )

  const TableHeader = props => {
    return (
      <TableHead>
        <TableRow>
          {
            headCells.map((headCell: any) => (
              <TableCell key={headCell.id}>

              </TableCell>
            ))
          }
        </TableRow>
      </TableHead>
    )
  }

  return {
    TabelContainer
  }
}

