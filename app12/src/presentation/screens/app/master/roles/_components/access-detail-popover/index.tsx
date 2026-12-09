import React from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import IconButton from '@mui/material/IconButton'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import Popover from '@mui/material/Popover'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { RoleModule, RoleType } from '@app/model/Role'
import PopoverIconButton from '@components/popover-icon-button'
import Divider from '@mui/material/Divider'
import * as _ from 'lodash'

interface AccessDetailPopoverProps extends ComponentProps {
  id: string
  module: RoleModule
  icon?: JSX.Element
}
const AccessDetailPopover: React.FC<AccessDetailPopoverProps> = props => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)
  const id = open ? props.id : undefined

  return (
    <div>
      <PopoverIconButton Icon={<MoreHorizIcon />} iconButtonProps={{ size: 'small', sx: { border: 0, width: '15px', height: '15px', marginLeft: '8px' } }}>
        {(pop) => {
          return (
            <div style={{ maxWidth: '350px' }}>
              <Typography variant={'h3'}>Detail Akses {props.module?.name}</Typography>
              <Divider className={'my-2'} />
              {props.module?.children?.map((next, index) => {
                return (
                  <div key={next?.id}>
                    <Typography className={'font-semibold mt-3'}>{next?.name}</Typography>
                    <Typography variant={'subtitle2'}>{_.join(next?.children?.map(a => a?.name), ', ') || '-'}</Typography>
                  </div>
                )
              })}
            </div>
          )
        }}
      </PopoverIconButton>
    </div>
  )
}

export default AccessDetailPopover