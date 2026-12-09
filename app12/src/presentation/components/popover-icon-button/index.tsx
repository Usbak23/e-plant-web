import React from 'react'
import {generateId} from '@presentation/utils/data'
import {IconButton, IconButtonProps, Popover, Icon, IconProps, PaperProps} from '@mui/material'
import {SortingIcon} from '@components/icons'
import SyncAltIcon from '@mui/icons-material/SyncAlt';

export type PopoverIconChildrenProps = {
  anchorEl: null | HTMLElement
  setAnchorEl: (props: null | HTMLElement) => void
  handleClose: () => void
}
export interface PopoverIconButtonProps {
  iconButtonProps?: Omit<IconButtonProps, 'onClick'>
  Icon?:JSX.Element
  paperProps?: PaperProps
  active?: boolean
  children: (props: PopoverIconChildrenProps) => React.ReactElement
  handleClickAway?: () => void
}
const PopoverIconButton: React.FC<PopoverIconButtonProps> = props => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
  const open = Boolean(anchorEl)
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const handleClickAway = () => {
    setAnchorEl(null)
    if (props.handleClickAway) handleClickAway()
  }
  const id = open ? 'popover-' + generateId() : undefined
  const Icon = props.Icon || <SyncAltIcon sx={{width: '16px', height: '16px', transform: 'rotate(90deg)'}}/>
  const active = props.active

  return (
    <div>
      <IconButton
        {...props.iconButtonProps}
        className={props.iconButtonProps?.className || 'rounded'}
        sx={{
          ...({
            border: active ? '1px solid #f5ecd3' : '1px solid #C4C4C4',
            backgroundColor: active ? `#f5ecd3` : 'transparent',
            color: active ? `#F0B10D` : 'inherit',
          }),
          ...(props.iconButtonProps?.sx),
        }}
        onClick={handleClick}
      >
        {Icon}
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClickAway || handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        PaperProps={{
          ...props?.paperProps,
          sx: {
            ...props.paperProps?.sx,
            borderRadius: '20px',
            padding: "16px",
          }
        }}
      >
        {props?.children({anchorEl, setAnchorEl, handleClose: handleClose })}
      </Popover>
    </div>
  )
}

export default PopoverIconButton