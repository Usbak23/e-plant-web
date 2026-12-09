import { Grid } from '@mui/material'
import React from 'react'

export interface TableCardRowProps {
  col: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | .5 | .75 | 1.125 | 1.2 | 1.25 | 1.375 | 1.5 | 1.625 | 1.75 | 1.8 | 1.875 | 2.125 | 2.2 | 2.25 | 2.375 | 2.4 | 2.5 | 2.65 | 2.75 | 2.85 | 3.125 | 3.25 | 3.5 | 3.75 | 4.25 | 4.75 | 10.875 | 'auto'
  className?: string
  style?: React.CSSProperties
  id?: string
  testId?: string
}

const TableCardRow: React.FC<TableCardRowProps> = ({ testId, col, ...props }) => {
  return (
    <Grid item data-test={testId} className={'items-center'} {...props} xs={12} md={col}>
      {props.children}
    </Grid>
  )
}

export default TableCardRow