import { Checkbox, FormControlLabel, Typography, FormControlLabelProps, CheckboxProps as MCheckboxProps, TypographyProps } from '@mui/material'
import { Field } from 'formik'
import React, { useRef } from 'react'

export interface CheckboxProps {
  name?: string
  id?: string
  label?: string
  formControlLabelProps?: Omit<FormControlLabelProps, 'control' | 'label'>
  checkboxProps?: MCheckboxProps
  labelProps?: TypographyProps
}
const CheckBox: React.FC<CheckboxProps> = ({ formControlLabelProps, checkboxProps, labelProps, ...props }) => {
  const checkboxRef = useRef<HTMLInputElement>(null)
  return (
    <FormControlLabel
      {...formControlLabelProps}
      onChange={(event, value) => {
        if (formControlLabelProps?.onChange) {
          formControlLabelProps.onChange(event, value)
        }
        checkboxRef.current?.click()
      }}
      control={
        <div>
          <Checkbox
            style={{ color: '#fff' }}
          />
          <Field
            innerRef={checkboxRef}
            type={'checkbox'}
            name={props?.name}
            style={{ display: 'none' }}
          />
        </div>
      }
      label={props?.label ? <Typography variant="subtitle1" {...labelProps}>{props.label}</Typography> : <></>}
    />
  )
}

export default CheckBox