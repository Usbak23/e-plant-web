import React from 'react'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import {FormControl, FormControlProps, FormHelperText, FormLabel, RadioProps, Typography, FormLabelProps, RadioGroupProps} from '@mui/material'
import {OptionProps} from '@app/model/Base'

export interface SimpleRadioProps {
  size?: FormControlProps['size']
  variant?: FormControlProps['variant']
  error?: FormControlProps['error']
  helperText?: string | false
  label: string
  required?: FormLabelProps['required']
  defaultValue: string
  name?: string
  row?: RadioGroupProps['row']
  onChange?: RadioGroupProps['onChange']
  options: OptionProps<string, string, string>[]
  value?: string
}
const SimpleRadio: React.FC<SimpleRadioProps> = props => {
  const size = props.size || 'small'
  const variant = props.variant || 'outlined'
  const error = props.error || false
  const required = props.required || false
  const name = props.name
  const row = props.row || true
  const options = props.options
  const value = props.value
  const helperText = props.helperText || ''

  return (
    <FormControl size={size} variant={variant} error={error} sx={{marginTop: '0px !important'}}>
      <FormLabel required={required} sx={{marginTop: '-5px', paddingBottom: '5px'}}>{props.label}</FormLabel>
      <RadioGroup
        defaultValue={props.defaultValue}
        {...(name ? {name, 'aria-label': name} : {})}
        row={row}
        onChange={props.onChange}
      >
        {options.map((option, index) => {
          return (
            <MyRadioOption key={option.id + '-index'} name={'gender'} value={option.value} label={option.displayValue || '-'} checked={value === option.value}/>
          )
        })}
      </RadioGroup>
      <FormHelperText error={error}>{helperText}</FormHelperText>
    </FormControl>
  )
}

export default SimpleRadio

function MyRadioOption(props: RadioProps & {label: string}) {
  const {label, ...radioProps} = props
  const styles = {
    border: `1px solid #4A4A4A`,
    minWidth: '28px',
    minHeight: '28px',
    borderRadius: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
  return (
    <Radio
      sx={{
        padding: '5px',
      }}
      checkedIcon={
        <Typography
          sx={{
            color: '#fff',
            backgroundColor: '#000',
            ...styles,
          }}>{label}</Typography>}
      icon={
        <Typography sx={{
          color: '#000',
          backgroundColor: '#fff',
          ...styles,
        }}>{label}</Typography>}
      {...radioProps}
    />
  )
}