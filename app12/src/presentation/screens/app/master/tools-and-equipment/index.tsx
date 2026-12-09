import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import React, { useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tabs from '@mui/material/Tabs'
import Tab, { TabProps } from '@mui/material/Tab'
import Button from '@components/button'
import { ButtonProps } from '@mui/material'
import CategoryItem from '@app/presentation/screens/app/master/tools-and-equipment/_components/category-item'
import MasterItem from '@presentation/screens/app/master/tools-and-equipment/_components/master-item'
import Item from '@presentation/screens/app/master/tools-and-equipment/_components/item'
import makeStyles from '@mui/styles/makeStyles'
import Grid from '@mui/material/Grid'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'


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


const ToolsAndEquipmentScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const [value, setValue] = React.useState('one');
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <Container maxWidth={false}>
      <Grid container className={'my-4 flex flex-col md:flex-row items-start md:items-center active: bg-black'}>
        <Grid item xs={12} md={3}>
          <Typography variant={'h1'}>Alat dan Perlengkapan</Typography>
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
              label="Item Kategori"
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
              label="Master Item"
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
              label="Item"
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
      {value === 'one' && <CategoryItem {...props} />}
      {value === 'two' && <MasterItem {...props} />}
      {value === 'three' && <Item {...props} />}
    </Container>
  )
}

const ToolsAndEquipmentScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentRead: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.toolAndEquipmentRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.toolAndEquipmentRead])
  return (
    access?.master?.toolAndEquipmentRead ?
      <ToolsAndEquipmentScreen {...props} />
      :
      <></>
  )
}

export default ToolsAndEquipmentScreenFinal
