import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import React from 'react'
import Typography from '@mui/material/Typography'
import Tabs from '@mui/material/Tabs'
import Tab, { TabProps } from '@mui/material/Tab'
import Harvest from '@app/presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/harvest'
import TakeCare from '@presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/take-care'
import makeStyles from '@mui/styles/makeStyles'
import Grid from '@mui/material/Grid'
import { Theme } from '@mui/material/styles'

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


const RKHScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const [value, setValue] = React.useState('one');
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };
  const detailRkh = props.db.ePlantation.rkh.rkhDetail?.data
  return (
    <Container maxWidth={false}>
      <Grid container className={'my-4 flex flex-col md:flex-row items-start md:items-center active: bg-black'}>
        <Grid item xs={12} md={3}>
          <Typography variant={'h1'}>{detailRkh?.rkh?.numberRkh || ''}</Typography>
        </Grid>
        <Grid item xs={12} md={6} className='flex items-center justify-center'>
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
              label="Panen"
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
              label="Rawat"
              sx={{
                fontSize: 15,
                border: '1px solid #111',
                borderRadius: 8,
                padding: '0px 20px',
                marginRight: 3,
              }}
            />
          </Tabs>
        </Grid>
        <Grid item xs={12} md={3} />
      </Grid>
      {value === 'one' && <Harvest {...props} />}
      {value === 'two' && <TakeCare {...props} />}
    </Container>
  )
}
export default RKHScreen
