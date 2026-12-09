import Button from '@components/button'
import {DialogActions, DialogContent} from '@mui/material'
import {ButtonProps, Dialog, DialogProps, IconButton, IconButtonProps, Typography, DialogTitle} from '@mui/material'
import theme from '@presentation/utils/theme'
import React from 'react'
import CloseIcon from '@mui/icons-material/Close'
import omit from 'lodash/omit'

type NextDialog = Omit<DialogProps, 'open' | 'fullWidth'>

/**
 * TODO: add loading state to button
 */
export interface MainDialogProps<InitEditValue = {}> extends NextDialog {
  openCloseState: [boolean, (prevValue: boolean) => void]
  title: string
  closeButtonProps?: IconButtonProps
  submitButtonLabel?: string
  cancelButtonLabel?: string
  submitButtonProps?: ButtonProps
  cancelButtonProps?: ButtonProps
  onClickOuterDialogClose?: boolean
  /**
   * @description
   * If 'submit' it will act as submit button
   */
  buttonRef?: React.RefObject<HTMLButtonElement>
}

const MainDialog: React.FC<MainDialogProps> = ({maxWidth, onClose, openCloseState, ...props}) => {
  const [open, setOpen] = openCloseState
  const onClickOuterDialogClose = props.onClickOuterDialogClose === undefined
  const closeDialog = () => setOpen(false)
  const handleClose = onClickOuterDialogClose ? closeDialog : undefined
  const maxWidth2 = maxWidth || 'sm'
  const dialogProps = omit(props, ['openCloseState', 'title', 'closeButtonProps', 'submitButtonLabel',
    'submitButtonProps', 'onClickOuterDialogClose', 'buttonRef', 'cancelButtonProps', 'cancelButtonLabel'])

  const handleClick = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    if (props.buttonRef?.current) {
      props.buttonRef.current.click()
      return
    }
    if (props.submitButtonProps?.onClick) {
      props.submitButtonProps.onClick(event)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={maxWidth2}
      fullWidth={true}
      disableEnforceFocus
      disableAutoFocus
      disableRestoreFocus
      {...dialogProps} >
      <DialogTitle className={'py3 md:py-7 px4 md:px-9'}>
        <Typography variant={'h2'} component={'span'}>{props.title}</Typography>
        <IconButton
          aria-label="close"
          onClick={props.closeButtonProps?.onClick || closeDialog}
          sx={{
            position: 'absolute',
            right: 16,
            top: 18,
            color: '#9e9e9e',
            '@media (max-width: 959px)': {
              right: 16,
              top: 8,
            }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <div className={'px-2 py-1 md:px-3 md:py-2 w-full'}>
          {props.children}
        </div>
      </DialogContent>
      <DialogActions>
        {props.cancelButtonProps ?
          <Button
            className={'my-2 md:my-4 mr-1 ' + props.cancelButtonProps?.className}
            {...props.cancelButtonProps}
          >{props?.cancelButtonLabel || 'Cancel'}</Button> : null}
        {
          props?.submitButtonProps ?
            <Button
              className={'my-2 md:my-4 mr-3 md:mr-6 ' + props?.submitButtonProps?.className}
              autoFocus
              onClick={handleClick}
              {...props.submitButtonProps}
            >{props.submitButtonLabel}</Button> :
            null
        }
      </DialogActions>
      
    </Dialog>
  )
}

export default MainDialog