import React, { useEffect } from 'react'
import Chip from '@mui/material/Chip'
import TextField, { TextFieldProps } from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import AddBoxIcon from '@mui/icons-material/AddBox';
import IconButton, { IconButtonProps } from '@mui/material/IconButton'
import { useYearRangeOptions } from '@domain/redux/e-plantation/master/hook'

type TextField2 = Omit<TextFieldProps, 'onChange' | 'value' | 'onKeyUp'>
export interface InputArrayProps extends TextField2 {
  id: string
  label: string
  values?: string[]
  onChange?: (values: string[]) => void
  iconButtonProps?: IconButtonProps
}
const InputArray: React.FC<InputArrayProps> = ({ iconButtonProps, ...props }) => {
  const [activeText, setActiveText] = React.useState<string>('')
  const [values, setValues] = React.useState<string[]>(props.values || [])
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setActiveText(value)
  }

  useEffect(() => {
    return () => {
      setActiveText('')
      setValues([])
    }
  }, [])
  const variant = props.variant || 'outlined'
  const size = props.size || 'small'

  const handleAdd = () => {
    if (!values.includes(activeText) && activeText !== '') {
      setValues([...values, activeText])
      if (props.onChange) props.onChange([...values, activeText])
      setActiveText('')
    }
  }

  return (
    <div>
      <TextField
        {...props}
        id={props.id}
        label={props.label}
        variant={variant}
        size={size}
        onChange={handleChange}
        value={activeText}
        InputProps={{
          endAdornment: (
            <InputAdornment position={'end'}>
              <IconButton
                {...iconButtonProps}
                size={'small'}
                onClick={handleAdd}
              >
                <AddBoxIcon />
              </IconButton>
            </InputAdornment>
          )
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            handleAdd()
          }
        }}
      />
      <div className={'flex flex-wrap'}>
        {values.map((val, index) => {
          return (
            <div key={val + index} style={{ marginRight: '4px', marginTop: '4px' }}>
              <Chip
                variant="outlined"
                size={'small'}
                sx={{
                  borderRadius: '6px',
                  padding: '0px',
                }}
                label={val}
                onDelete={() => {
                  const finalVal = values.filter(vl => vl !== val)
                  setValues([...finalVal])
                  if (props.onChange) props.onChange([...finalVal])
                }}
              />
              <input type={'hidden'} name={`${props.name}[${index}]`} value={val} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default InputArray