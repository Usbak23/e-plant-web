import * as React from 'react';
import InputUnstyled, { InputUnstyledProps } from '@mui/base/InputUnstyled';
import { styled } from '@mui/system';
import { useEffect, useState, useRef } from 'react'

const StyledInputElement = styled('input')`
  width: 100%;
  font-size: 0.9rem;
  //font-family: IBM Plex Sans, sans-serif;
  font-weight: 400;
  line-height: 1em;
  //background: rgb(243, 246, 249);
  //border: 1px solid #e5e8ec;
  //border-radius: 10px;
  //padding: 6px 10px;
  color: #20262d;
  //transition: width 300ms ease;

  &:hover {
    //background: #eaeef3;
    //border-color: #e5e8ec;
  }

  &:focus {
    outline: none;
    //width: 5px;
    //transition: width 200ms ease-out;
  }
  
  &::placeholder {
    font-style: italic;
  }
`;


const CustomInputForTableForward = React.forwardRef(function CustomInput(
  props: InputUnstyledProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  return (
    <InputUnstyled components={{ Input: StyledInputElement }} {...props} ref={ref} />
  );
});

interface CustomInputForTableProps extends InputUnstyledProps {
  onInputChange?: (value: string) => void
  onBulkPaste?: (values: string[], startIndex: number) => void
  blockIndex?: number
}
export default function CustomInputForTable({ value, onChange, onBlur, onBulkPaste, blockIndex = 0, ...props }: CustomInputForTableProps) {
  const [isFocused, setIsFocused] = useState(false)
  const [localValue, setLocalValue] = useState('')

  // Sync external value to local state only when not focused
  React.useEffect(() => {
    if (!isFocused) {
      setLocalValue(value !== undefined && value !== null ? String(value) : '')
    }
  }, [value, isFocused])

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (onBulkPaste) {
      const pastedText = e.clipboardData.getData('text');
      const values = pastedText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line !== '');
      
      if (values.length > 1) {
        e.preventDefault();
        onBulkPaste(values, blockIndex);
        return;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const target = e.target as HTMLInputElement
      const inputs = Array.from(document.querySelectorAll('input:not([disabled])'))
      const currentIndex = inputs.indexOf(target)
      const nextInput = inputs[currentIndex + 1] as HTMLInputElement
      if (nextInput) {
        nextInput.focus()
        nextInput.select()
      }
    }
  }

  return <CustomInputForTableForward
    aria-label="table input"
    placeholder="..."
    value={localValue}
    onPaste={handlePaste}
    onFocus={(e) => {
      setIsFocused(true)
      const target = e.target as HTMLInputElement
      target.select()
    }}
    onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false)
      const newValue = e.target.value
      if (props.onInputChange) props.onInputChange(newValue)
    }}
    onChange={(e) => {
      setLocalValue(e.target.value)
    }}
    onKeyDown={handleKeyDown}
    // @ts-ignore
    onWheel={event => event.target.blur()}
    {...props}
  />;
}