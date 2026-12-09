import { OptionProps } from '@app/model/Base'
import {
  FormControl,
  InputLabel,
  Select,
  SelectProps,
  OutlinedInput,
  MenuItem,
  FormControlProps,
  InputLabelProps,
  MenuItemProps, FormHelperText
} from '@mui/material'
import React, { useEffect } from 'react'

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

// To Avoid label overlap with textfield please read this link below
//  https://stackoverflow.com/questions/56472438/select-outlineinput-label-with-shrink-property-not-same-as-textfield-when-empty

export interface SelectBoxProps extends SelectProps {
  id: string
  label?: string
  options: OptionProps[]
  formControlProps?: Omit<FormControlProps, 'id'>
  inputLabelProps?: Omit<InputLabelProps, 'id'>
  menuItemProps?: Omit<MenuItemProps, 'id' | 'value'>
  error?: FormControlProps['error']
  fullWidth?: boolean
  helperText?: string | false
  styles?: React.CSSProperties;
  inputProps?: any
}

const SelectBox: React.FC<SelectBoxProps> = ({ id, input, label, MenuProps, options, formControlProps, inputLabelProps, menuItemProps, fullWidth, helperText, error, styles, inputProps, ...props }) => {
  const formControlId = id + '-form-control'
  const [value, setValue] = React.useState('')
  const labelId = id + '-label'
  const inputLabel = React.useRef(null);
  const fullWidth2 = fullWidth !== undefined ? fullWidth : true
  const nextOptions = [
    // {id: '', value: '', displayValue: <em style={{color: '#b3b3b3'}}>None</em>},
    ...options,
  ]

  React.useEffect(() => {
    if (props.value) {
      setValue(props.value as string)
    } else {
      setValue('')
    }
  }, [props.value])

  return (
    <FormControl id={formControlId} {...formControlProps} fullWidth={fullWidth2} error={error} >
      {label && <InputLabel
        id={labelId}
        {...inputLabelProps}
        required={props.required}
        shrink
        ref={inputLabel}
        htmlFor="outlined-age-always-notched"
      >{label}</InputLabel>}
      <Select
        {...props}
        style={{ textAlign: "left", }}
        displayEmpty
        labelId={labelId}
        id={id}
        input={<OutlinedInput label={label} />}
        MenuProps={MenuProps}
        required={props.required}
        defaultValue={''}
        value={value}
      >
        <MenuItem value={props.value as string} sx={{ display: 'none' }}>{''}</MenuItem>
        <MenuItem value={''}><em style={{ color: '#b3b3b3' }}>{props.placeholder}</em></MenuItem>
        {nextOptions.map((option, index) => {
          return (
            <MenuItem
              id={option.id + '-menuItem-' + index}
              key={option.id + '-' + index}
              value={option.value}
              selected={option.value === props.value}
              {...menuItemProps}
            >
              {option.displayValue}
            </MenuItem>
          )
        })}
      </Select>
      <FormHelperText error={error}>{helperText}</FormHelperText>
    </FormControl>
  )
};

export default SelectBox