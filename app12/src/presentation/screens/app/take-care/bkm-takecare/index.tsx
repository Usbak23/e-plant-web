import { ComponentProps } from "@app/model/ComponentProps"
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchBKMTakeCare from "./_components/search-org-divis-date-foremanId"
import Access from "@domain/utils/accesses"
import { useAccessValue } from "@domain/utils/hooks/access"
import { useEffect } from "react"

const BKMTakeCareScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    bkmTakeCare: {
      bkmTakeCareRead: useAccessValue(roleModules, Access.BKM_TAKECARE_READ),
    },
  }
  useEffect(() => {
    if (access?.bkmTakeCare?.bkmTakeCareRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.bkmTakeCare?.bkmTakeCareRead])

  return (
    access?.bkmTakeCare?.bkmTakeCareRead ?
      <Container maxWidth={false}>
        <Box className={'flex flex-col justify-center'}>
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Buku Kerja Mandor Rawat
            </Typography>
            <div className={'mt-12'}>
              <SearchBKMTakeCare {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default BKMTakeCareScreen