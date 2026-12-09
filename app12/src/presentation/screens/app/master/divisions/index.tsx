import { ComponentProps } from '@app/model/ComponentProps'
import DivisionTableContext, { DivisionTableContextType } from '@presentation/screens/app/master/divisions/context'
import React, { ChangeEvent, useContext, useEffect } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import { DivisionPagingParams, DivisionType } from '@app/model/Division'
import { getDivisionPaging } from '@domain/redux/e-plantation/division/actions'
import Table from '@components/table'
import Link from '@components/link'
import routes from '@presentation/Routes'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditDivisionDialog from '@presentation/screens/app/master/divisions/_components/create-or-edit-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { LoadingButton } from '@mui/lab'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import { OrganizationPagingParams } from '@app/model/Organization'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { fixedIntoThreeNumbers } from '@app/presentation/utils/data'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import FilterOrgDivAssDivDialog from './_components/filter-org-div-assdiv-dialog'

const useStyles = makeStyles((theme: Theme) => ({
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  }
}))

const CreateDivisionButton: React.FC<ComponentProps & { organization?: string }> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(DivisionTableContext)
  const cardDataOrganization = () => {
    props.dispatch.ePlantation.organization?.getOrganizationDetail({ id: props.router.query?.id as string })
  }
  return (
    <React.Fragment>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-8'}>Tambah Divisi</Button>
      {
        open === true &&
        <CreateOrEditDivisionDialog
          {...props}
          initEditValue={{
            organization: {
              id: props.organization!
            }
          } as DivisionType}
          callback={() => {
            refreshTable()
            if (props.organization) {
              cardDataOrganization()
            }
          }}
          organization={props.organization}
          openCloseState={openCloseState}
        />
      }
    </React.Fragment>
  )
}

const DeleteDivisionButton: React.FC<ComponentProps &
{
  data: DivisionType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.division.clearStateDeleteDivision()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.division.deleteDivision({ id: data?.id }).unwrap()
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
        title={`Anda yakin ingin menghapus Divisi?`}
        message={`Menghapus divisi akan menghapus data di dalamnya dan tidak dapat dikembalikan.`} onClickOuterDialog={handleClose}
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

const SearchDivision: React.FC<ComponentProps> = () => {
  const context = useContext<DivisionTableContextType>(DivisionTableContext)
  const refreshTable = useRefreshTable(DivisionTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Divisi', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Divisi') || (activeLabel === '') ? event.target.value : '',
      }
    })
  }
  const handleSearch = () => {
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Divisi')?.value!,
      }
    })
  }, [advancedSearches.find((advanced) => advanced.label === 'Nama Divisi')?.value])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      advancedSearches={advancedSearches}
      onHitEnter={(event) => {
        // @ts-ignore
        const value = event?.target?.value

        // default search
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Nama Divisi') {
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

const SortDivision: React.FC<ComponentProps> = () => {
  const context = useContext<DivisionTableContextType>(DivisionTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ handleClose }) => {
        const handleClickItem = (sort: OrganizationPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort,
            }
          })
          handleClose()
        }

        return (
          <div>
            <div className={'text-center mb-2 '}>
              <Typography className={'font-bold'}>Urutkan</Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('name:asc')}
                sx={{
                  backgroundColor: selected === 'name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Divisi A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Divisi Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportDivisionsCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const { loading, error } = props.db.ePlantation.division.exportCsvStatus
  const dataListDivision = props.db.ePlantation.division.divisionsPaging.data
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.division.exportDivisionsCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.division.clearStateExportDivisionsCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        variant={'contained'}
        disabled={dataListDivision?.docs?.length === 0}
      >Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Divisi?'}
        message={'Data Divisi akan diekspor dalam format.csv'}
        onClickOuterDialog={() => setOpen(true)}
        variant={'warning'}
        primaryButtonProps={{
          label: 'Export',
          onClick: () => handleClick()
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpen(false)
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={openError}
          title={'Periksa internet atau server anda'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
    </>
  )
}

const FilterDivision: React.FC<ComponentProps & { organizations?: string[] }> = props => {
  const openCloseStateFilter = React.useState(false)
  const [openFilterDialog, setOpenFilterDialog] = openCloseStateFilter
  return (
    <>
      <Button onClick={() => setOpenFilterDialog(true)} className={'whitespace-nowrap px-8'}>Filter</Button>
      {
        <FilterOrgDivAssDivDialog {...props} openCloseState={openCloseStateFilter} />
      }
    </>
  )
}

const DivisionToolbar: React.FC<ComponentProps & { title?: string, organization?: string, isDetailOrg?: Boolean }> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      divisionManage: useAccessValue(roleModules, Access.DIVISION_MANAGE),
    },
  }

  return (
    <Box
      className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
    >
      <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap'}>{props.title || 'Divisi'}</Typography>
      <Box mr={30} />
      <SearchDivision {...props} />
      <Box mr={1} />
      <SortDivision {...props} />
      <Box mr={1} />
      {
        props?.isDetailOrg ? undefined :
          <>
            <FilterDivision {...props} />
            <Box mr={1} />
          </>
      }
      {
        props.isDetailOrg ? undefined :
          <>
            <ExportDivisionsCsvButton {...props} />
            <Box mr={1} />
          </>
      }
      {access?.master?.divisionManage &&
        <CreateDivisionButton {...props} organization={props.organization} />
      }
    </Box>
  )
}

const DivisionTable: React.FC<ComponentProps & { organization?: string }> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()
  const context = useContext<DivisionTableContextType>(DivisionTableContext)
  const refreshTable = useRefreshTable(DivisionTableContext)
  const [editDialog, setEditDialog] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<DivisionType | null>(null)
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin
  const cardDataOrganization = () => {
    props.dispatch.ePlantation.organization?.getOrganizationDetail({ id: router.query?.id as string })
  }
  const listOrgUser = props?.db?.ePlantation?.organization?.organizationsList?.data
  function filterManage(organizationId: string) {
    const data = listOrgUser?.find(r => r?.id === organizationId)?.id
    if (data) {
      return true
    }
    return false
  }
  const listDivUser = props?.db?.ePlantation?.division?.divisionsList?.data

  function filterScopeDivision(divisioId: string) {
    const dataId = listDivUser?.find((r) => r?.id === divisioId)?.id
    if (dataId) {
      return true
    } else {
      return false
    }
  }

  function getAccess(idOrg: string, idDiv: string) {
    if (isSuperAdmin) {
      return true
    } else {
      if (access?.master?.divisionManage && filterManage(idOrg) && filterScopeDivision(idDiv)) {
        return true
      } else {
        return false
      }
    }
  }

  useEffect(() => {
    refreshTable()
  }, [context.state?.params?.organizations?.toString(), context.state.params?.divisions?.toString(), context.state.params?.assistantDivisions?.toString()])

  const query = createQueryTable<DivisionType, DivisionPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    name: context.state.params?.name,
    organization: props.organization,
    organizations: context.state?.params?.organizations?.toString() || '',
    divisions: context?.state?.params?.divisions?.toString() || '',
    assistantDivisions: context?.state?.params?.assistantDivisions?.toString() || ''

  }, getDivisionPaging)
  const classes = useStyles()
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.division.deleteStatus?.error as HTTPErrorType
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      divisionManage: useAccessValue(roleModules, Access.DIVISION_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={DivisionTableContext}
        data={query}
        columns={[
          {
            render(row: DivisionType) {
              return (
                <TableCard
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Nama Divisi</Typography>
                    <Link href={routes.divisions + `/${row.id}`} className={classes.subContent}>{row?.name || '-'}</Link>
                  </TableCardRow>
                  {
                    props.organization ? undefined : (
                      <TableCardRow col={2}>
                        <Typography variant={'subtitle2'}>Nama Organisasi</Typography>
                        <Typography className={'font-semibold'}>{row?.organization?.name || '-'}</Typography>
                      </TableCardRow>
                    )
                  }
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Asisten Divisi</Typography>
                    <Typography className={'font-semibold'}>{row?.assistantDivision?.name || '-'}</Typography>
                  </TableCardRow>
                  {
                    props.organization ? (
                      <TableCardRow col={2}>
                        <Typography variant={'subtitle2'}>Jumlah Blok</Typography>
                        <Typography className={'font-semibold'}>{row?.blocks || 0}</Typography>
                      </TableCardRow>
                    ) : (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Jumlah Blok</Typography>
                        <Typography className={'font-semibold'}>{row?.blocks || 0}</Typography>
                      </TableCardRow>
                    )
                  }
                  {
                    props?.organization ? (
                      <TableCardRow col={2}>
                        <Typography variant={'subtitle2'}>Jumlah Pokok</Typography>
                        <Typography className={'font-semibold'}>{row?.totalTree || 0}</Typography>
                      </TableCardRow>
                    )
                      :
                      (
                        <TableCardRow col={1}>
                          <Typography variant={'subtitle2'}>Jumlah Pokok</Typography>
                          <Typography className={'font-semibold'}>{row?.totalTree || 0}</Typography>
                        </TableCardRow>
                      )
                  }
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Luas Divisi</Typography>
                    <Typography className={'font-semibold'}>{row?.area || 0}</Typography>
                  </TableCardRow>
                  {
                    props.organization ? (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>SPH</Typography>
                        <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row.sph)}</Typography>
                      </TableCardRow>
                    ) :
                      (
                        <TableCardRow col={1}>
                          <Typography variant={'subtitle2'}>SPH</Typography>
                          <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row.sph)}</Typography>
                        </TableCardRow>
                      )
                  }
                  {
                    props.organization ? (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Jumlah Karyawan</Typography>
                        <Typography className={'font-semibold'}>{row?.totalUser}</Typography>
                      </TableCardRow>
                    ) :
                      (
                        <TableCardRow col={1}>
                          <Typography variant={'subtitle2'}>Jumlah Karyawan</Typography>
                          <Typography className={'font-semibold'}>{row?.totalUser}</Typography>
                        </TableCardRow>
                      )
                  }
                  {getAccess(row?.organization?.id!, row?.id) ?
                    < TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton
                          onClick={() => {
                            selectRow(row)
                            setEditDialog(true)
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteDivisionButton
                          {...props}
                          router={router}
                          data={row}
                          openCloseError={openCloseDeleteError}
                          openCloseSuccess={openCloseDeleteSuccess}
                        />
                      </div>
                    </TableCardRow>
                    :
                    <TableCardRow col={1} />
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {
        access?.master?.divisionManage && editDialog === true &&
        <CreateOrEditDivisionDialog
          {...props}
          router={router}
          openCloseState={[editDialog, setEditDialog]}
          isEdit={true}
          initEditValue={selectedRow!}
          callback={() => {
            refreshTable()
            setEditDialog(false)
            selectRow(null)
          }}
        />
      }
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ''}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={error?.errorDetail?.title || 'Error'}
          message={error?.errorDetail?.message || ''}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                router?.replace("/404")
              }
            }
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Divisi berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            if (props.organization) {
              cardDataOrganization()
            }
            setTimeout(() => {
              refreshTable()
              openCloseDeleteSuccess[1](false)
            }, 500)
          }
        }}
      />
    </>
  )
}

interface DivisionScreenProps extends ComponentProps {
  title?: string
  organization?: string
  organizations?: string[]
  divisions?: string[]
  isDetailOrg?: boolean
}

export const DivisionsScreen: React.FC<DivisionScreenProps> = props => {
  const [state, updateContext] = React.useState<TableState<DivisionType, Partial<DivisionPagingParams>>>({ refreshKey: 0 })
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      divisionRead: useAccessValue(roleModules, Access.DIVISION_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.divisionRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.divisionRead])
  useEffect(() => {
    props?.dispatch?.ePlantation?.organization?.getOrganizationList({})
    props?.dispatch?.ePlantation?.division?.getDivisionList({})
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.master?.divisionRead ?
      <DivisionTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <DivisionToolbar {...props} title={props.title || ''} organization={props.organization} isDetailOrg={props.isDetailOrg} />
          <DivisionTable {...props} organization={props.organization} />
        </Container>
      </DivisionTableContext.Provider>
      :
      <></>
  )
}

export default DivisionsScreen