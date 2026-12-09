import * as React from 'react';
import InputUnstyled, { InputUnstyledProps } from '@mui/base/InputUnstyled';
import { styled } from '@mui/system';
import { useEffect, useState } from 'react'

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


const CustomInputForTableRKBForward = React.forwardRef(function CustomInput(
  props: InputUnstyledProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  return (
    <InputUnstyled components={{ Input: StyledInputElement }} {...props} ref={ref} />
  );
});

interface CustomInputForTableRKBProps extends InputUnstyledProps {
  onInputChange?: (value: { qty: any, janjang: any }) => void
}
export default function CustomInputForTableRKB({ value, onChange, onBlur, ...props }: CustomInputForTableRKBProps) {
  const [inputValue, setInputValue] = useState({
    qty: '',
    janjang: '',
  })

  // if (inputValue?.qty) {
  //   return <CustomInputForTableRKBForward
  //     aria-label="table input"
  //     placeholder="..."
  //     value={inputValue?.qty}
  //     onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
  //       const { name, value } = e.target
  //       setInputValue({
  //         ...inputValue,
  //         [name]: value
  //       })
  //       // if (props.onInputChange) props.onInputChange(setInputValue({ 
  //       //   ...inputValue,
  //       //   [name]: value
  //       // }))
  //     }}
  //     onChange={(e) => {
  //       const { name, value } = e.target
  //       console.log(value, '<<v')
  //       setInputValue({
  //         ...inputValue,
  //         [name]: value
  //       })
  //     }}
  //     // @ts-ignore
  //     onWheel={event => event.target.blur()}
  //     {...props}
  //   />
  // } else {
    return <CustomInputForTableRKBForward
      aria-label="table input"
      placeholder="..."
      value={{inputValue}}
      onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setInputValue({
          ...inputValue,
          [name]: value
        })
        if (props.onInputChange) props?.onInputChange({
          qty: '',
          janjang: value
        })
      }}
      onChange={(e) => {
        const { name, value } = e.target
        setInputValue({
          ...inputValue,
          [name]: value
        })
      }}
      // @ts-ignore
      onWheel={event => event.target.blur()}
      {...props}
    />;
  // }
}