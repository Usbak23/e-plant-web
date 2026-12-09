import { ComponentProps } from "@app/model/ComponentProps"
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchFertilization from "./_components/search-components"
import Access from "@domain/utils/accesses"
import { useAccessValue } from "@domain/utils/hooks/access"
import { useEffect } from "react"

const FertilizationScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    fertilization: {
      fertilizationRead: useAccessValue(roleModules, Access.FERTILIZATION_READ),
    },
  }
  useEffect(() => {
    if (access?.fertilization?.fertilizationRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.fertilization?.fertilizationRead])

  return (
    access?.fertilization?.fertilizationRead ?
      <Container maxWidth={false}>
        <Box className={'flex flex-col justify-center'}>
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Realisasi Pemupukan
            </Typography>
            <div className={'mt-12'}>
              <SearchFertilization {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default FertilizationScreen