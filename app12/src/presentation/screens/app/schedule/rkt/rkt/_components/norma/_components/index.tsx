import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import React from 'react'
import Box from '@mui/material/Box'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import AlatPerlengkapan from '@app/presentation/screens/app/schedule/rkt/rkt/_components/norma/_components/norma-tool-equipment'
import MasterItem from '@presentation/screens/app/master/tools-and-equipment/_components/master-item'
import Item from '@presentation/screens/app/master/tools-and-equipment/_components/item'
import makeStyles from '@mui/styles/makeStyles'
import NormaActivity from './norma-activity'
import { RktFormNormaType } from '@app/model/Rkt'
import NormaMaterial from './norma-material'
import NormaToolEquipment from '@app/presentation/screens/app/schedule/rkt/rkt/_components/norma/_components/norma-tool-equipment'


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


const CreateNormaScreen = ({ values, formikProps }: { values: RktFormNormaType, formikProps:any }) => {
  const classes = useStyles()
  const [value, setValue] = React.useState('one');
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <Container maxWidth={false}>
      <Box className={'my-4 flex flex-col justify-center md:flex-row items-start md:items-center text-center active: bg-black'}>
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
            label="Norma Aktivitas"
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
            label="Norma Material"
            sx={{
              fontSize: 15,
              border: '1px solid #111',
              borderRadius: 8,
              padding: '0px 20px',
              marginRight: 3,
            }}
          />
          <Tab
            value="three"
            className={value === 'three' ? classes.active_tabStyle : classes.default_tabStyle}
            label="Norma Alat dan Perlengkapan"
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
      {value === 'one' && <NormaActivity values={values} formikProps={formikProps} />}
      {value === 'two' && <NormaMaterial values={values} formikProps={formikProps}/>}
      {value === 'three' && <NormaToolEquipment values={values} formikProps={formikProps}/>}
    </Container>
  )
}

export default CreateNormaScreen
