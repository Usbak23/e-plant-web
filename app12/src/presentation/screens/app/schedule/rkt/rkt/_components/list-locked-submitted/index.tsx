import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import React, { useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import RktLock from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/locked'
import RKtSubmit from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/submitted'
import makeStyles from '@mui/styles/makeStyles'
import routes from '@app/presentation/Routes'


type Theme = any
const useStyles = makeStyles((theme: Theme) => ({
  default_tabStyle: {
    background: '#E5E5E5',
    color: 'black !important'
  },
  active_tabStyle: {
    background: '#24272B',
    color: 'white !important',
  }
}))


const RktAcceptedSubmittedScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const q = props.router.query as { organizationId: string, year?: string, status: string }
  const organization = props.db.ePlantation.organization.organizationDetail?.data
  const [value, setValue] = React.useState('one');
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  useEffect(() => {
    if (q.organizationId) {
      props.dispatch.ePlantation.organization.getOrganizationDetail({ id: q.organizationId }).unwrap()
    }
  }, [q.organizationId])
  useEffect(() => {
    if (q?.status === "draft") {
      setValue('two')
    } else {
      setValue('one')
    }
  }, [q?.status])

  return (
    <Container maxWidth={false}>
      <Box className={'my-6 flex-col md:flex-row items-start md:items-start'}>
        <Typography variant={'h1'} component={'h2'}>{`Rencana Kerja Tahunan ${organization?.name || ''}`}</Typography>
      </Box>
      <Box className={'my-4 flex flex-col md:flex-row justify-center md:items-center active: bg-black'}>
        <Box mb={5} />
        <Tabs
          value={value}
          onChange={handleChange}
          TabIndicatorProps={{
            style: {
              display: 'none'
            }
          }}
        >
          <Tab
            className={value === 'one' ? classes.active_tabStyle : classes.default_tabStyle}
            value="one"
            label="RKT Yang Disetujui"
            onClick={() => {
              props.router.replace(`${routes.rkt}/${q?.organizationId}/?year=${q?.year}&status=publish`)
            }}
            sx={{
              fontSize: 15,
              border: '1px solid #111',
              borderRadius: 8,
              padding: '0px 20px',
              marginRight: 3,
            }}
          />
          <Tab
            value="two"
            className={value === 'two' ? classes.active_tabStyle : classes.default_tabStyle}
            label="RKT Yang Diajukan"
            onClick={() => {
              props.router.replace(`${routes.rkt}/${q?.organizationId}/?year=${q?.year}&status=draft`)
            }}
            sx={{
              fontSize: 15,
              border: '1px solid #111',
              borderRadius: 8,
              padding: '0px 20px',
              marginRight: 3,
            }}
          />
        </Tabs>
      </Box>
      {value === 'one' && <RKtSubmit {...props} />}
      {value === 'two' && <RktLock {...props} />}
    </Container>
  )
}

export default RktAcceptedSubmittedScreen
