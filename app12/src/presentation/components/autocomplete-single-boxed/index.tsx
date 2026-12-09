import React, {useState, useEffect} from 'react'
import MAutocomplete, {AutocompleteProps} from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField'
import {OptionProps} from '@app/model/Base'
import {TextFieldProps, InputAdornment, CircularProgress} from '@mui/material'
import {makeStyles} from '@mui/styles'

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
export interface AutocompleteSingleBoxedProps extends AutocompleteProps2 {
  id: string
  options: OptionProps<string, string, string>[]
  label: string
  required?: boolean
  inputTextProps?: TextFieldProps
  placeholder?: any
  name?: string
  error?: TextFieldProps['error']
  helperText?: TextFieldProps['helperText']
  loading?: boolean
  disabled?: boolean
  className?: any;
}

const AutocompleteSingleBoxed: React.FC<AutocompleteSingleBoxedProps> = ({id, options, inputTextProps, label, placeholder, name, required, error, helperText, loading, ...props}) => {
  const classes = useStyles()
  // const [open, setOpen] = useState(false)
  // const [options, setOptions] = React.useState<readonly OptionProps<string, string, string>[]>([]);
  // function sleep(delay = 0) {
  //   return new Promise((resolve) => {
  //     setTimeout(resolve, delay);
  //   });
  // }

  // useEffect(() => {
  //   let active = true

  //   if (!loading) {
  //     return undefined
  //   }

  //   (async () => {
  //     await sleep(1e3)
  //     if (active) {
  //       setOptions([...options]);
  //     }
  //   })

  //   return () => {
  //     active = false
  //   }

  // }, [loading])


  // useEffect(() => {
  //   if (!open) {
  //     setOptions([]);
  //   }
  // }, [open]);

  return (
    <MAutocomplete
      {...props}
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
            disabled={props?.disabled}
            className={props?.className}
            InputProps={{
              ...params.InputProps,
              ...inputTextProps?.InputProps,
              autoComplete: 'off',
              endAdornment: (
                <InputAdornment position="end">
                  {loading ? <CircularProgress color={'inherit'} size={20} className={(loading === true) ? `${classes.customDisable}` : ''} /> : null}
                  {params.InputProps.endAdornment}
                </InputAdornment>
              )
            }}
            required={required}
            label={label}
            InputLabelProps={{shrink: true}}
            placeholder={placeholder}
          />
        )
      }}
    />
  )
}

export default AutocompleteSingleBoxed