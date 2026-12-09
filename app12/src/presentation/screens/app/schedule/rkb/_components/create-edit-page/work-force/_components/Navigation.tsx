import React, { useContext, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import {
  RKBCreateEditContext, RKBCreateEditStateContextType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import { sleep } from '@presentation/utils/data'

const Navigation: React.FC<ComponentProps & { onClickNext(): void }> = ({ onClickNext, ...props }) => {
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const setStep = (index: number) => {
    // @ts-ignore
    setState((prevState) => ({
      ...prevState,
      stepIndex: index
    }))
  }
  return (
    <Box sx={{ paddingRight: 18, paddingLeft: 18, marginTop: '5px', marginBottom: 10 }}>
      <Grid container spacing={3} sx={{ pt: 3 }}>
        <Grid item xs={12} md={6}>
          <Button
            disabled
            variant="contained" color="secondary" type='submit' sx={{ width: '100%' }}
            onClick={() => setStep(0)}
          >Sebelumnya</Button>
        </Grid>
        <Grid item xs={12} md={6}>
          <Button
            disabled={function () {
              // @ts-ignore
              const hasValue = state?.step2FormValues?.takeCaringData?.filter((r: any) => r?.hkAmmount > 0)?.length > 0
              // @ts-ignore
              if (state?.step2FormValues?.takeCaringData?.length > 0) {
                if (hasValue) {
                  return false
                } else {
                  return true
                }
              }
            }()}
            variant="contained" color="primary" type='submit' sx={{ width: '100%' }}
            onClick={async () => {
              onClickNext()
              await sleep(300)()
              setStep(1)
            }}
          >Selanjutnya</Button>
        </Grid>
      </Grid>
    </Box >
  )
}

export default Navigation