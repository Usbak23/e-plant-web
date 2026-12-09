import React from 'react'
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { styled } from '@mui/material/styles';
import Chip from '@mui/material/Chip';
import MAutocomplete, { AutocompleteProps } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import { OptionProps } from '@app/model/Base'
import { TextFieldProps, InputAdornment, CircularProgress } from '@mui/material'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { makeStyles } from '@mui/styles'

const useStyles = makeStyles(() => ({
  customDisable: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  },
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  }
}));

type AutocompleteProps2 = Omit<AutocompleteProps<any, any, any, any>, 'renderInput'>
export interface AutocompleteBoxedProps extends AutocompleteProps2 {
  id: string
  options: OptionProps<string, string, string>[]
  label: string
  required?: boolean
  inputTextProps?: TextFieldProps
  placeholder?: string
  name?: string
  error?: TextFieldProps['error']
  helperText?: TextFieldProps['helperText']
  loading?: boolean
}
const AutocompleteBoxed: React.FC<AutocompleteBoxedProps> = ({ id, options, inputTextProps, label, placeholder, name, required, error, helperText, loading, ...props }) => {
  const filterSelectedOptions = props.filterSelectedOptions || true
  const classes = useStyles()
  const multiple = Boolean(props.multiple)
  return (
    <MAutocomplete
      {...props}
      multiple={multiple}
      id={id}
      options={options}
      getOptionLabel={(option) => option.displayValue || ""}
      isOptionEqualToValue={(option, value) => option?.id === value?.id}
      className={(loading === true) ? `${classes.customArrow}` : ''}
      renderInput={(params) => {
        return (
          <TextField
            {...inputTextProps}
            {...params}
            error={error}
            helperText={helperText}
            InputProps={{
              ...params.InputProps,
              ...inputTextProps?.InputProps,
              autoComplete: 'off',
              ...(params.InputProps.startAdornment ? { startAdornment: params.InputProps.startAdornment } : {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize={'small'} />
                  </InputAdornment>
                )
              }),
              endAdornment: (
                <InputAdornment position="end">
                  {loading ? <CircularProgress color={'inherit'} size={20} className={(loading === true) ? `${classes.customDisable}` : ''} /> : null}
                  {params.InputProps.endAdornment}
                </InputAdornment>
              )
            }}
            required={required}
            label={label}
            InputLabelProps={{ shrink: true }}
            placeholder={placeholder}
          />
        )
      }}
    />
  )
}

export default AutocompleteBoxed
