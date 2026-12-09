import { ComponentProps } from '@app/model/ComponentProps'
import React, { forwardRef } from 'react'
import ApproverTab from '@presentation/screens/app/master/employees/employee/_components/ApproverTab'
import WorkspaceTab from '@presentation/screens/app/master/employees/employee/_components/WorkspaceTab'
import EmployeeInformation from '@presentation/screens/app/master/employees/employee/_components/EmployeeInformation'
import Typography from '@mui/material/Typography'

// eslint-disable-next-line react/display-name
export const PrintScreen: React.FC<ComponentProps> = forwardRef((props, ref) => {
  return (
    <div ref={ref}>
      <div className={'p-10'}>
        <Typography variant={'h3'} className={'mb-3'}>Data Karyawan</Typography>
        <EmployeeInformation {...props} printing={true} />
      </div>
      <div>
        <Typography variant={'h2'} className={'mb-3 px-10'}>Penanggung Jawab</Typography>
        <div style={{ margin: "0 40px 35px 40px" }}>
          <ApproverTab {...props} printing={true} />
        </div>
      </div>
      <div>
        <Typography variant={'h2'} className={'mb-3 px-10'}>Lingkup Kerja</Typography>
        <div style={{ margin: "0 40px 35px 40px" }}>
          <WorkspaceTab {...props} printing={true} />
        </div>
      </div>
    </div>
  )
}
)

