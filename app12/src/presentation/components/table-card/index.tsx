import { Grid } from '@mui/material'
import React from 'react'

export interface TableCardProps {
  className?: string
  style?: React.CSSProperties
  id?: string
  testId?: string
}

const TableCard: React.FC<TableCardProps> = ({ testId, style, className, ...props }) => {
  return (
    <Grid
      container spacing={0}
      data-test={testId}
      style={style}
      {...props}
      className={!className ? 'bg-white rounded-lg py-4 px-10 items-start border-1 cursor-pointer' : className}
      sx={{
        backgroundColor: '#fff',
        // '& :hover': {
        //   backgroundColor: '#f5f5f5'
        // }
      }}
    >
      {props.children}
    </Grid>
  )
}

export default TableCard