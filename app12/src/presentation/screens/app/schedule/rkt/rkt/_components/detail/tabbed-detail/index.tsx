import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import { ComponentProps } from '@app/model/ComponentProps'
import React from 'react'
import Typography from '@mui/material/Typography'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import EmployeeTab from '../_components/EmployeeTab'
import MaterialTab from '../_components/MaterialTab'
import VolumeTab from '../_components/VolumeTab'

const TabbedDetail: React.FC<ComponentProps> = props => {
  const [value, setValue] = React.useState('1');

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  }

  return (
    <TabContext value={value}>
      <Tabs className='mx-6' value={value} onChange={handleChange} aria-label="disabled tabs example">
        <Tab label={<Typography>Volume Fisik</Typography>} value={'1'} />
        <Tab label={<Typography>Tenaga Kerja</Typography>} value={'2'} />
        <Tab label={<Typography>Material</Typography>} value={'3'} />
      </Tabs>
      <div>
        <TabPanel value={'1'}>
          <VolumeTab {...props} />
        </TabPanel>
        <TabPanel value={'2'}>
          <EmployeeTab {...props} />
        </TabPanel>
        <TabPanel value={'3'}>
          <MaterialTab {...props} />
        </TabPanel>
      </div>
    </TabContext>
  )
}

export default TabbedDetail