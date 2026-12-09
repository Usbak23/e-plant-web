import Button, {ButtonProps} from '@components/button'
import {DialogActions, IconButton, Typography} from '@mui/material'
import Dialog from '@mui/material/Dialog';
import React from 'react'
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined'
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

export interface DialogButtonProps extends Omit<ButtonProps, 'color' | 'onClick' | 'autoFocus'> {
  /**
   * @description Button label
   */
  label: string

  /**
   * @description the action when button is clicked
   */
  onClick(): void | Promise<void>
}

export interface ConfirmationDialogProps {
  open: boolean

  /**
   * @description Optional, variant of the dialog
   * @default warning
   */
  variant?: 'error' | 'success' | 'warning' | 'info' | 'high' | 'wtf' | 'low'

  /**
   * @description Optional, default value true
   */
  displayIcon?: boolean

  /**
   * @description Optional, default value follow the variant icon type Please take a look to figma for detail icon
   */
  icon?: JSX.Element

  /**
   * @description Mandatory, the title of confirmation dialog
   */
  title: string

  /**
   * @description Mandatory, the description or excerpt
   */
  message?: string

  /**
   * @description Function to trigger when outer dialog is clicked/touched
   */
  onClickOuterDialog(): void

  disableOuterClick?: boolean

  /**
   * @description the property of PrimaryButton of the dialog
   */
  primaryButtonProps?: DialogButtonProps

  /**
   * @description the property of SecondaryButton of the dialog
   */
  secondaryButtonProps?: Omit<DialogButtonProps, 'onClick'> & {onClick?: Pick<DialogButtonProps, 'onClick'>['onClick']}
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({open, onClickOuterDialog, ...props}) => {
  const variant = props?.variant || 'info'
  const topIcon = props.icon || getIcons(variant)
  const primaryButton = props.primaryButtonProps
  const secondaryButton = props.secondaryButtonProps
  const displayIcon = props.displayIcon || true
  const disabledOuterClick = props.disableOuterClick || false
  const color = variant === 'high' || variant === 'wtf' ? 'error' : (variant === 'low' ? 'info' : variant)

  return (
    <>
      <Dialog
        fullWidth
        maxWidth={'xs'}
        open={open}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        disableEnforceFocus
        disableAutoFocus
        disableRestoreFocus
        {...(!disabledOuterClick ? {onClose: onClickOuterDialog} : {})}
      >
        <div className={'text-center p-2.5 md:p-5'}>
          {displayIcon ? topIcon : null}
          <Typography component={'p'} variant={'h2'} className={'mt-2 md:mt-4'}>{props.title}</Typography>
          <Typography component={'p'} className={'mt-2 md:mt-4'}>{props.message}</Typography>
          <DialogActions className={'mt-2 md:mt-4 justify-center'} style={{justifyContent: 'center'}} sx={{justifyContent: 'center'}}>
            <Button
              {...primaryButton}
              {...(!primaryButton ? {className: 'hidden'} : {})}
              color={color}
              variant={primaryButton?.variant || 'contained'}
            >{primaryButton?.label}</Button>
            <Button
              {...secondaryButton}
              {...(!secondaryButton ? {className: 'hidden'} : {})}
              color={'primary'}
              variant={secondaryButton?.variant || 'contained'}
              onClick={secondaryButton?.onClick || onClickOuterDialog}
              autoFocus
            >{secondaryButton?.label}</Button>
          </DialogActions>
        </div>
      </Dialog>
    </>
  )
}

export default ConfirmationDialog


function getIcons(variant: Pick<ConfirmationDialogProps, 'variant'>['variant']) {
  const width = 50
  const height = 50
  if (variant === 'error' || variant === 'warning') {
    return (
      <IconButton size={'small'} disableRipple>
        <ErrorOutlineOutlinedIcon style={{width, height}} color={variant}/>
      </IconButton>
    )
  }
  if (variant === 'success') {
    return (
      <IconButton size={'small'} disableRipple>
        <CheckCircleOutlineOutlinedIcon style={{width, height}} color={'success'}/>
      </IconButton>
    )
  }
  return (
    <IconButton size={'small'} disableRipple>
      <InfoOutlinedIcon style={{width, height}} color={'info'}/>
    </IconButton>
  )
}