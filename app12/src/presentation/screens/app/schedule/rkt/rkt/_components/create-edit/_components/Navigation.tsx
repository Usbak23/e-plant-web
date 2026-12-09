import React, { useContext } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'

const Navigation: React.FC<ComponentProps & { onClickNext(): void, onClickPrev(): void, lengthBlock?: boolean, step: number, disabled?: boolean }> = ({ onClickNext, onClickPrev, lengthBlock, step, disabled = false, ...props }) => {
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const setStep = (index: number) => {
    // @ts-ignore
    setState((prevState) => {
      const newState = {
        ...prevState,
        stepIndex: index
      }
      return newState
    })
  }
  return (
    <Box sx={{ paddingRight: 18, paddingLeft: 18 }}>
      <Grid container spacing={3} sx={{ pt: 3 }}>
        <Grid item xs={12} md={6}>
          <Button
            variant="contained" color="secondary" type='submit' sx={{ width: '100%' }}
            onClick={() => {
              const stepFinal = step - 1
              onClickPrev()
              setStep(stepFinal)
            }}
          >Sebelumnya</Button>
        </Grid>
        <Grid item xs={12} md={6}>
          <Button
            disabled={disabled || function () {
              if (lengthBlock) {
                if (step === 1 || step === 2) {
                  if (state?.step2FormData?.length > 0) {
                    return false
                  } else {
                    return true
                  }
                }
              }
            }()}
            variant="contained" color="primary" type='submit' sx={{ width: '100%' }}
            onClick={async () => {
              await onClickNext()
              
              // Only set step if not step 2 (workers handles it internally)
              if (step !== 2) {
                const stepFinal = step + 1
                setStep(stepFinal)
              }
            }}
          >Selanjutnya</Button>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Navigation