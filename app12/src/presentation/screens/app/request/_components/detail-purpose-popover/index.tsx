import React, { useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import Typography from '@mui/material/Typography'
import PopoverIconButton from '@components/popover-icon-button'
import Divider from '@mui/material/Divider'

interface PurposeDetailPopoverProps extends ComponentProps {
  id: string
  module: any
  icon?: JSX.Element
  name?: JSX.Element
}

const PurposeDetailPopover: React.FC<PurposeDetailPopoverProps> = props => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const open = Boolean(anchorEl)
  const id = open ? props.id : undefined
  return (
    <div >
      <PopoverIconButton Icon={<MoreHorizIcon />} iconButtonProps={{ size: 'small', sx: { width: 'auto', display: 'inline-block', border: 'none' } }}>
        {(pop) => {
          return (
            <div style={{ maxWidth: '350px' }}>
              <Typography variant={'h3'} className={'text-xs'}>Detail Tujuan Permintaan</Typography>
              <Divider className={'my-2'} />
              <Typography variant={'caption'} className={'italic mt-3'}>{props?.module}</Typography>
            </div>
          )
        }}
      </PopoverIconButton>
    </div >
  )
}

export default PurposeDetailPopover
