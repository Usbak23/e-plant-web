import React from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Typography from '@mui/material/Typography'
import { RoleType } from '@app/model/Role'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import * as _ from 'lodash'
import AccessDetailPopover from '@presentation/screens/app/master/roles/_components/access-detail-popover'

interface AccessListProps extends ComponentProps { }
const AccessList: React.FC<AccessListProps> = props => {
  const detail = props.db.user.role.roleDetail?.data as RoleType
  const modules = detail?.modules || []
  return (
    <div>
      <Typography variant={'h3'} className={'mb-6'}>Izin Akses</Typography>
      {modules.map((module, index) => {
        const access = module?.children || []
        return (
          <TableCard key={module.id}>
            <TableCardRow col={3}>
              <Typography variant={'subtitle2'}>Modul</Typography>
              <Typography color={'#F0B10D'}>{module?.name || '-'}</Typography>
            </TableCardRow>
            <TableCardRow col={8}>
              <Typography variant={'subtitle2'}>Detail Akses</Typography>
              <div className={'flex items-center'}>
                <Typography>{_.join(access.map(a => a?.name), ', ') || '-'}</Typography>
                <AccessDetailPopover id={module.id} module={module} {...props} />
              </div>
            </TableCardRow>
          </TableCard>
        )
      })}
    </div>
  )
}

export default AccessList