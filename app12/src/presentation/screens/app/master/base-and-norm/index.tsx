import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchBaseAndNorm from './_components'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { useEffect } from 'react'

const BaseAndNormScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormRead: useAccessValue(roleModules, Access.BASE_AND_NORM_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.baseAndNormRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.baseAndNormRead])

  return (
    access?.master?.baseAndNormRead ?
      <Container maxWidth={false}>
        <Box className="flex flex-col justify-center">
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Basis
            </Typography>
            <div className={'mt-12'}>
              <SearchBaseAndNorm {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default BaseAndNormScreen