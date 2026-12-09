import {ComponentProps} from '@app/model/ComponentProps'
import React from 'react'
import Typography from '@mui/material/Typography'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import Container from '@mui/material/Container'

interface EmployeeInfoProps extends ComponentProps {
  printing?: boolean
}

const ApproverTab: React.FC<EmployeeInfoProps> = props => {
  const detail = props.db.ePlantation.employee.employeeDetail?.data
  const arrApprover = detail?.approvals?.map((e: any) => {
    const container: any = {};
    container.approverId = e?.id;
    container.name = e?.name;
    return container
  })
  return (
    <React.Fragment>
      {
        arrApprover && arrApprover.length > 0 ?
          arrApprover.map((row: any, index: any) => {
            return (
              <div key={index} className={'mb-2'}>
                <TableCard style={{
                  background: props?.printing ? '#F5F5F5' : 'white', borderRadius: 8
                }}>
                  <TableCardRow col={3}>
                    <Container>
                      <Typography variant={'subtitle2'}>Nama Pemberi Persetujuan</Typography>
                      <Typography
                        className={'font-semibold no-underline'}
                        color={'#F0B10D'}
                      >
                        {row?.name || '-'}
                      </Typography>
                    </Container>
                  </TableCardRow>
                </TableCard>
              </div>
            )
          })
          :
          <Typography className="px-10" variant={'h3'}>Tidak ada data</Typography>
      }
    </React.Fragment>
  )
}

export default ApproverTab