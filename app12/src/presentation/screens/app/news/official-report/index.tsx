import { ComponentProps } from "@app/model/ComponentProps"
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchOfficialReport from "./_components/search-official-report"
import Access from "@domain/utils/accesses"
import { useAccessValue } from "@domain/utils/hooks/access"
import { useEffect } from "react"

const OfficialReportScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    OfficialReport: {
      OfficialReportRead: useAccessValue(roleModules, Access.OFFICIAL_REPORT_READ),
    },
  }
  useEffect(() => {
    if (access?.OfficialReport?.OfficialReportRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.OfficialReport?.OfficialReportRead])

  return (
    access?.OfficialReport?.OfficialReportRead ?
      <Container maxWidth={false}>
        <Box className={'flex flex-col justify-center'}>
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Berita Acara
            </Typography>
            <div className={'mt-12'}>
              <SearchOfficialReport {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default OfficialReportScreen