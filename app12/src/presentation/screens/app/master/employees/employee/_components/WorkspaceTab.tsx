import { ComponentProps } from '@app/model/ComponentProps'
import React from 'react'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import Typography from '@mui/material/Typography'
import uniqBy from 'lodash/uniqBy'
import { Container } from '@mui/material'
import Link from '@app/presentation/components/link'

interface EmployeeInfoProps extends ComponentProps {
  printing?: boolean
}

const WorkspaceTab: React.FC<EmployeeInfoProps> = props => {
  const detail = props.db.ePlantation.employee.employeeDetail?.data
  const arrayOrg = detail?.userDivisions?.map((r: any) => {
    const container: any = {};
    container.orgId = r?.division?.organization?.id
    container.orgName = r?.division?.organization?.name
    return container
  })
  const arrayOrgUniq = uniqBy(arrayOrg, 'orgId')
  const arrayWorkerSpace = arrayOrgUniq?.map((r: any, i: any) => {
    const container: any = {}
    container.orgId = r?.orgId
    container.orgName = r?.orgName
    container.divId = detail?.userDivisions?.filter((row: any, index: any) => row?.division?.organization?.id === r?.orgId)
    return container
  })
  return (
    <div>
      {arrayWorkerSpace?.length > 0 ? arrayWorkerSpace?.map((row: any, i: any) => {
        return (
          row?.orgId !== undefined && row?.orgName !== undefined && row?.divId?.length > 0 && (
            <div key={i} className={'mb-2'}>
              <TableCard style={{
                background: props?.printing ? '#F5F5F5' : 'white', borderRadius: 8
              }}>
                {!props?.printing ?
                  <>
                    <TableCardRow col={3}>
                      <Container>
                        <Typography variant={'subtitle2'}>Organisasi</Typography>
                        <Link
                          className={'font-semibold no-underline'}
                          color={!props?.router?.asPath?.includes("print") ? '#F0B10D' : '#24272B'}
                        >
                          {row?.orgName || '-'}
                        </Link>
                      </Container>
                    </TableCardRow>
                    <TableCardRow col={3}>
                      <Container>
                        <Typography variant={'subtitle2'}>Divisi</Typography>
                        <Typography className={'font-semibold'} sx={{ whiteSpace: "pre-wrap" }}>{row?.divId?.map((r: any) => r?.division?.name)?.join("\n") || '-'}</Typography>
                      </Container>
                    </TableCardRow>
                  </>
                  :
                  <>
                    <div style={{ display: "flex" }}>
                      <div style={{ marginRight: 50 }}>
                        <Container>
                          <Typography variant={'subtitle2'}>Organisasi</Typography>
                          <Link
                            className={'font-semibold no-underline'}
                            color={!props?.router?.asPath?.includes("print") ? '#F0B10D' : '#24272B'}
                          >
                            {row?.orgName || '-'}
                          </Link>
                        </Container>
                      </div>
                      <div>
                        <Container>
                          <Typography variant={'subtitle2'}>Divisi</Typography>
                          <Typography className={'font-semibold'} sx={{ whiteSpace: "pre-wrap" }}>{row?.divId?.map((r: any) => r?.division?.name)?.join("\n") || '-'}</Typography>
                        </Container>
                      </div>
                    </div>
                  </>
                }
              </TableCard>
            </div>
          )

        )
      }
      )
        :
        <div>
          <Typography className={'font-semibold'} >
            Tidak Ada Data
          </Typography>
        </div>
      }
    </div >
  )
}

export default WorkspaceTab