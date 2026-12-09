import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import {ComponentProps} from '@app/model/ComponentProps'
import React from 'react'
import Typography from '@mui/material/Typography'
import ApproverTab from '@presentation/screens/app/master/employees/employee/_components/ApproverTab'
import WorkspaceTab from '@presentation/screens/app/master/employees/employee/_components/WorkspaceTab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'

const TabbedDetail: React.FC<ComponentProps> = props => {
  const [value, setValue] = React.useState('1');

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  }

  return (
    <TabContext value={value}>
      <Tabs value={value} onChange={handleChange} aria-label="disabled tabs example">
        <Tab label={<Typography>Pemberi Persetujuan</Typography>} value={'1'} />
        <Tab label={<Typography>Lingkup Kerja</Typography>} value={'2'} />
      </Tabs>
      <div>
        <TabPanel value={'1'}>
          <ApproverTab {...props} />
        </TabPanel>
        <TabPanel value={'2'}>
          <WorkspaceTab {...props} />
        </TabPanel>
      </div>
    </TabContext>
  )
}

export default TabbedDetail