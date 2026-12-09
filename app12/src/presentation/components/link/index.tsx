import NextLink from 'next/link'
import React from 'react'
import {LinkProps, Link as MLink} from '@mui/material'
export type {LinkProps} from '@mui/material'

const Link: React.FC<LinkProps> = ({href, children, ...props}) => {
  if (href) {
    return (
      <NextLink href={href} passHref>
        <MLink {...props} href={href}>{children}</MLink>
      </NextLink>
    )
  }
  return (
    <MLink {...props}>{children}</MLink>
  )
}

export default Link