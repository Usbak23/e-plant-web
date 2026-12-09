import Link from 'next/link'
import React from 'react'
import {ButtonProps, Button as MButton} from '@mui/material'
export type {ButtonProps} from '@mui/material'

const Button: React.FC<ButtonProps> = ({href, children, ...props}) => {

  if (href) {
    return (
      <Link href={href} passHref>
        <MButton
          {...props}
          href={href}
        >
          {children}
        </MButton>
      </Link>
    )
  }
  return (
    <MButton {...props}>{children}</MButton>
  )
}

export default Button