import React from 'react'
import { Alert as MAlert, AlertProps as MAlertProps, AlertTitle } from '@mui/material'

export interface AlertProps {
  severity: 'low' | 'success' | 'warning' | 'info' | 'error' | 'high' | 'wtf'
  message: string
  title?: string
  code?: string | number
  materialAlertProps?: Omit<MAlertProps, 'severity'>
}

const Alert: React.FC<AlertProps> = props => {
  const severity = getAlert(props.severity)
  return (
    <MAlert severity={severity} {...props.materialAlertProps}>
      {/* <AlertTitle>{props.code}</AlertTitle> */}
      <AlertTitle>{props.title}</AlertTitle>
      {props.message}
    </MAlert>
  )
}

export default Alert

function getAlert(al: string): 'error' | 'info' | 'success' | 'warning' {
  if (['high', 'wtf', 'error'].includes(al)) {
    return 'error'
  }
  if (['low', 'warning'].includes(al)) {
    return 'warning'
  }
  return al as 'error' | 'info' | 'success' | 'warning'
}