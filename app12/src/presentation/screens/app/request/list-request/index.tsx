import { ComponentProps } from "@app/model/ComponentProps"
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchMyRequest from "./_components/search-start-component"
import Access from "@domain/utils/accesses"
import { useAccessValue } from "@domain/utils/hooks/access"
import { useEffect } from "react"

const MyRequestScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    MyRequest: {
      MyRequestRead: useAccessValue(roleModules, Access.LISTREQUEST_READ),
    },
  }
  useEffect(() => {
    if (access?.MyRequest?.MyRequestRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.MyRequest?.MyRequestRead])

  return (
    access?.MyRequest?.MyRequestRead ?
      <Container maxWidth={false}>
        <Box className={'flex flex-col justify-center'}>
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Daftar Permintaan Gudang
            </Typography>
            <div className={'mt-12'}>
              <SearchMyRequest {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default MyRequestScreen