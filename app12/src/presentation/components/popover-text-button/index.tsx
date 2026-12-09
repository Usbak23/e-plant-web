import React from 'react'
import { generateId } from '@app/presentation/utils/data'
import Button from '@mui/material/Button'
import { ButtonProps } from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { PaperProps } from '@mui/material';

export type PopoverTextButtonChildrenProps = {
  anchorEl: null | HTMLElement
  setAnchorEl: (props: null | HTMLElement) => void
  handleClose: () => void
}

export interface PopoverTextButtonProps {
  name?: string
  buttonProps?: Omit<ButtonProps, 'onClick'>
  paperProps?: PaperProps
  active?: boolean
  children: (props: PopoverTextButtonChildrenProps) => React.ReactElement
  handleClickAway?: () => void
  variant?: "text" | "contained" | "outlined" | undefined
}

const PopoverTextButton: React.FC<PopoverTextButtonProps> = props => {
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
  const Name = props.name
  const active = props.active

  return (
    <div>
      <Button
        variant={props.variant} onClick={handleClick}
        {...props.buttonProps}
        className={props.buttonProps?.className}
        sx={{
          ...({
            backgroundColor: active ? `#f5ecd3` : 'transparent',
            color: active ? `#1E73C8` : '#1E73C8',
            display: 'inline-block',
            width: 'auto',
            margin: '-5px'

          }),
          ...(props.buttonProps?.sx),
        }}
        size={'small'}
      >
        <Typography variant="caption">{Name}</Typography>
      </Button>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClickAway || handleClose}
        anchorOrigin={{
          vertical: 'top',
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
        {props?.children({ anchorEl, setAnchorEl, handleClose: handleClose })}
      </Popover>
    </div>
  )
}

export default PopoverTextButton
