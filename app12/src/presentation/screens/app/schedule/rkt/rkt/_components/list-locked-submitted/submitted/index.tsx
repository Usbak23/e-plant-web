import { ComponentProps } from '@app/model/ComponentProps'
import React, { ChangeEvent, MouseEvent, useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useContext } from 'react'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import RktTableContext, { RktTableContextType } from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/context'
import { RktPagingParams, RktType } from '@app/model/Rkt'
import Container from '@mui/material/Container'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getRktPaging } from '@domain/redux/e-plantation/rkt/actions'
import Table from '@components/table'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import makeStyles from '@mui/styles/makeStyles'
import Link from '@components/link'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import IconButton from '@mui/material/IconButton'
import SortingButton from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/_components/sorting-button'
import { ReportButton, CreateRKTButton, LockedButton } from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/_components/norma-report-create-button'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import routes from '@presentation/Routes'
import EmptyStateModule from '@app/presentation/components/empty-state'
import StatusBadge from '@app/presentation/components/status-badge'
import isNull from 'lodash/isNull'
import isEmpty from 'lodash/isEmpty'
import { fixedTwoNum } from '@app/presentation/utils/data'

const useStyles = makeStyles(() => ({
  subContent: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  }
}))

const DeleteLockedRktButton: React.FC<ComponentProps &
{
  data: RktType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const classes = useStyles()
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.rkt.clearStateDeleteRkt()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.rkt.deleteRkt({ id: data?.id as string }).unwrap()
      props.openCloseSuccess[1](true)
    } catch (e) {
      setDialogError(true)
    }
  }
  return (
    <div>
      <IconButton onClick={() => setOpenDialog(true)}>
        <DeleteOutlineOutlinedIcon />
      </IconButton>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus RKT yang diajukan?`}
        message={`Menghapus RKT yang diajukan akan menghapus data didalamnya dan tidak dapat dikembalikan.`}
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose
        }}
      />
    </div>
  )
}

const rktUserCreated = (name?: string, nip?: string, nameCategory?: string): string => {
  if (name && nip && nameCategory) {
    return [name, nip, nameCategory].join(' - ')
  } else if (name && nip) {
    return [name, nip].join(' - ')
  }
  return ' - '
}

const RktSubmittedTable: React.FC<ComponentProps> = (props) => {
  const context = useContext<RktTableContextType>(RktTableContext)
  const refreshTable = useRefreshTable(RktTableContext)
  const [selectedRow, selectRow] = React.useState<RktType | null>(null)
  const q = props.router.query as { organizationId: string, year?: string }
  const organizationId = q.organizationId
  const year = q?.year ? new Date(q.year) : new Date()
  const query = createQueryTable<RktType, RktPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 5,
    sort: context.state.params?.sort,
    status: 'publish',
    organization: organizationId,
    year: year.getFullYear().toString(),
    subActivity: context.state.params?.subActivity
  }, getRktPaging)
  const classes = useStyles()
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktManage: useAccessValue(roleModules, Access.RKT_MANAGE),
    },
  }
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const normValue = props.db.ePlantation.rkt.getRktPagingStatus?.data?.rktItem
  const RktListValue = props.db.ePlantation.rkt.getRktPagingStatus?.data?.docs
  useEffect(() => {
    context?.updateContext({
      ...context?.state,
      refreshKey: context?.state?.refreshKey + 1
    })
  }, [q?.organizationId, q?.year])
  return (
    <>
      {
        (RktListValue?.length >= 0) && normValue &&
        <TableCard
          style={{ backgroundColor: 'rgba(255, 199, 39, 0.15)' }}
        >
          <TableCardRow col={2}>
            <Typography variant={'subtitle2'}>Alat</Typography>
            <Typography className={'font-semibold no-underline'} color={'#F0B10D'}
              onClick={() => {
                props?.router?.push({
                  pathname: `${routes?.rkt}/${q?.organizationId}/item/`,
                  query: {
                    year: q?.year
                  }
                })
              }}
            >{normValue?.name || '-'}</Typography>
          </TableCardRow>
          <TableCardRow col={2}>
            <Typography variant={'subtitle2'}>Kuantitas</Typography>
            <Typography className={'font-semibold no-underline'} color={'#F0B10D'}>{isNull(normValue?.qty) ? '-' : normValue?.qty}</Typography>
          </TableCardRow>
        </TableCard>
      }
      <Table
        Context={RktTableContext}
        data={query}
        columns={[
          {
            render(row: RktType) {
              return (
                <>
                  <Box className={'mb-4'} />
                  <TableCard
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <TableCardRow col={2}>
                      <Typography variant={'subtitle2'}>SubAktivitas</Typography>
                      <Link href={routes.getOrganizationRKTDetailUrl(q.organizationId!, row?.id, q?.year)} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.subActivity?.name || '-'}</Link>
                    </TableCardRow>
                    <TableCardRow col={2}>
                      <Typography variant={'subtitle2'}>Divisi</Typography>
                      <Typography className={classes.subContent}>{row?.division?.name || '-'}</Typography>
                    </TableCardRow>
                    <TableCardRow col={2}>
                      <Typography variant={'subtitle2'}>Volume Fisik Rencana</Typography>
                      <Typography className={classes.subContent}>{fixedTwoNum(row?.physicalPlanVolume || 0) || '-'}</Typography>
                    </TableCardRow>
                    <TableCardRow col={4}>
                      <Typography variant={'subtitle2'}>Pembuat</Typography>
                      <Typography className={classes.subContent}>{rktUserCreated(row?.user?.name, row?.user?.nip, row?.user?.role?.name) || '-'}</Typography>
                    </TableCardRow>
                    <TableCardRow col={2}>
                      <Box className={'flex'}  >
                        <div className={'flex-grow'} />
                        <StatusBadge status={row?.status as any || 'publish'} />
                        {access?.schedule?.rktManage && !row?.lockRkt && (
                          <>
                            <IconButton
                              onClick={async () => {
                                selectRow(row)
                                await props?.dispatch?.ePlantation?.rkt?.getdetailRkt({ id: row?.id }).unwrap()
                                await props.router.push(routes.getOrganizationRktUpdateUrl(q.organizationId, row.id, q?.year))
                              }}
                            >
                              <CreateOutlinedIcon />
                            </IconButton>
                            <DeleteLockedRktButton {...props} router={props.router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                          </>
                        )}
                      </Box>
                    </TableCardRow>
                  </TableCard>
                </>

              )
            }
          }
        ]}
        localization={{
          body: {
            emptyDataSourceMessage: (
              !isNull(normValue) && !isEmpty(normValue) ?
                undefined
                :
                <EmptyStateModule orgName='RKT yang Disetujui' moduleName=''  {...props} />
            )
          }
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Berhasil Hapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          }
        }}
      />
    </>
  )
}

const SearchRktSubmitted: React.FC<ComponentProps> = props => {
  const context = useContext<RktTableContextType>(RktTableContext)
  const refreshTable = useRefreshTable(RktTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Sub Aktivitas', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        subActivity: (activeLabel === 'Sub Aktivitas') || (activeLabel === '') ? event.target.value : '',
      }
    })
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return { ...prev, value: '' }
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        subActivity: advancedSearches.find((advanced) => advanced.label === 'Sub Aktivitas')?.value!,
      }
    })
  }, [advancedSearches])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      advancedSearches={advancedSearches}
      onHitEnter={(event) => {
        // @ts-ignore
        const value = event?.target?.value
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Sub Aktivitas') {
              return {
                ...advanced,
                value,
              }
            }
            return advanced
          }))
        }

        // advanced search
        setAdvancedSearches((prevs) => prevs.map(advanced => {
          if (advanced.label === activeLabel) {
            return {
              ...advanced,
              value,
            }
          }
          return advanced
        }))
      }}
      onChangeLabel={(label) => setActiveLabel(label)}
      onClickDeleteChip={(current) => {
        setAdvancedSearches((searches) => searches.map((search) => {
          if (search.label === current.label) {
            return {
              ...search,
              value: null
            }
          }
          return search
        }))
        setActiveLabel('')
        setTimeout(refreshTable, 200)
      }}
    />
  )
}

const RktSubmittededToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktManage: useAccessValue(roleModules, Access.RKT_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <SearchRktSubmitted {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <ReportButton {...props} />
      {access?.schedule?.rktManage &&
        <>
          <div className="ml-1">
            <Box mr={1} />
            <CreateRKTButton {...props} />
          </div>
          <div className="ml-1">
            <Box mr={1} />
            <LockedButton {...props} />
          </div>
        </>
      }
    </Box>
  )
}

const RktSubmitted: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<RktType, Partial<RktPagingParams>>>({ refreshKey: 0 })
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <Container maxWidth={false}>
      <RktTableContext.Provider value={{ state, updateContext }}>
        <RktSubmittededToolbar {...props} />
        <RktSubmittedTable {...props} />
      </RktTableContext.Provider >
    </Container>
  )
}

export default RktSubmitted
