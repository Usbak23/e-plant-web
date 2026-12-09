import React, {ChangeEvent, MouseEvent, useContext, useEffect} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import {EmployeePagingParams, EmployeeType} from '@app/model/Employee'
import EmployeeTableContext, {EmployeeTableContextType} from '@presentation/screens/app/master/employees/context'
import {Box, Button, Container, IconButton, ListItemIcon, MenuItem, TablePagination, Typography} from '@mui/material'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import {LoadingButton} from '@mui/lab'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import Link from '@components/link'
import routes from '@presentation/Routes'
import {getEmployeePaging} from '@domain/redux/e-plantation/employee/actions'
import CreateOrEditEmployeeDialog from '@presentation/screens/app/master/employees/_components/create-or-edit-dialog'
import {System} from '@domain/services/System'
import {generateId} from '@presentation/utils/data'
import * as _ from 'lodash'
import Tooltip, {tooltipClasses, TooltipProps} from "@mui/material/Tooltip";
import {styled} from '@mui/material/styles';
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import FilterOrgDivEmployeeDialog from './_components/filter-org-div-employee-dialog'

const BootstrapTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} arrow classes={{popper: className}} />
))(({theme}) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: "#F6F6F6",
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#F6F6F6",
    color: '#000',
    fontSize: '12px'
  },
  textAlign: 'center'
}));

const CreateEmployeeButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(EmployeeTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-12'}>
        Tambah Karyawan
      </Button>
      <CreateOrEditEmployeeDialog openCloseState={[open, setOpenDialog]} {...props} callback={refreshTable} />
    </>
  )
}

const ExportEmployeesCsvButton: React.FC<ComponentProps> = props => {
  const {data, loading, error} = props.db.ePlantation.employee.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.employee.exportEmployeesCsv({}).unwrap()
    } catch (e) {
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.employee.clearStateExportEmployeesCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton loading={loading} disabled={loading} onClick={handleClick} className={'whitespace-nowrap px-7'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity || 'error'}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<EmployeeTableContextType>(EmployeeTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: EmployeePagingParams['sort']) => {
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
                <Typography sx={{color: 'inherit'}}>Nama Karyawan A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Nama Karyawan Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Diubah</Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const SearchEmployees: React.FC<ComponentProps> = props => {
  const context = useContext<EmployeeTableContextType>(EmployeeTableContext)
  const refreshTable = useRefreshTable(EmployeeTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'NIP', value: null},
    {label: 'Nama', value: null},
    {label: 'No. Telp', value: null},
    {label: 'Peran', value: null}
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        nip: (activeLabel === 'NIP') || (activeLabel === '') ? event.target.value : '',
        name: activeLabel === 'Nama' ? event.target.value : '',
        phoneNumber: activeLabel === 'No. Telp' ? event.target.value : '',
        roleName: activeLabel === 'Peran' ? event.target.value : '',
      }
    })
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return {...prev, value: ''}
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        nip: advancedSearches.find((advanced) => advanced.label === 'NIP')?.value!,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama')?.value!,
        phoneNumber: advancedSearches.find((advanced) => advanced.label === 'No. Telp')?.value!,
        roleName: advancedSearches.find((advanced) => advanced.label === 'Peran')?.value!
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'NIP')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Nama')?.value,
    advancedSearches.find((advanced) => advanced.label === 'No. Telp')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Peran')?.value
  ])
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
            if (_.isNull(advanced?.value) || (advanced.label === null)) {
              return {
                ...advanced,
                value: null
              }
            }
            return advanced
          }))
        }

        // advanced search
        setAdvancedSearches((prevs) => prevs.map(advanced => {
          if (advanced?.label === activeLabel) {
            return {
              ...advanced,
              value,
            }
          }
          if (advanced?.value === null && value === '') {
            return {
              ...advanced,
              value: null,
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

          if (search.label === null) {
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

const ExportEmployeeCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const context = useContext<EmployeeTableContextType>(EmployeeTableContext)
  const {data, loading, error} = props?.db?.ePlantation?.employee?.exportCsvStatus
  const employeeDataList = props?.db?.ePlantation?.employee?.employeesList?.data
  const [openError, setOpenError] = React.useState(false)
  const [openCsv, setOpenCsv] = React.useState(false)
  const handleClick = async () => {
    try {
      await props?.dispatch?.ePlantation?.employee?.exportEmployeesCsv({organizations: (context?.state?.params?.organizations?.toString() || ''), divisions: (context?.state?.params?.divisions?.toString() || ''), userIds: (context?.state?.params?.userIds?.toString() || '')}).unwrap()
      setOpenCsv(false)
    } catch (e) {
      setOpenCsv(false)
      setOpenError(true)
    }
  }

  useEffect(() => {
    return () => {
      props?.dispatch?.ePlantation?.employee?.clearStateExportEmployeesCsv()
    }
  }, [])

  return (
    <React.Fragment>
      <LoadingButton loading={loading} onClick={() => setOpenCsv(true)} className={'whitespace-nowrap px-7'} variant={'contained'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={openCsv}
        title={'Anda yakin akan mengekspor data Karyawan?'}
        message={'Data Karyawan akan diekspor dalam format.csv'}
        onClickOuterDialog={() => setOpenCsv(true)}
        variant={'warning'}
        primaryButtonProps={{
          label: 'Export',
          onClick: () => handleClick()
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpenCsv(false)
        }}
      />
    </React.Fragment>
  )

}

const FilterEmployee: React.FC<ComponentProps> = props => {
  const openCloseStateFilterEmp = React.useState(false)
  const [openFilterDialogEmp, setOpenFilterDialogEmp] = openCloseStateFilterEmp
  return (
    <>
      <Button onClick={() => setOpenFilterDialogEmp(true)} className={'whitespace-nowrap px-8'}>Filter</Button>
      {/* {<FilterEmployee {...props} openCloseState={openCloseStateFilterEmp} />} */}
      {
        <FilterOrgDivEmployeeDialog {...props} openCloseState={openCloseStateFilterEmp} />
      }
    </>
  )
}

const EmployeesToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      employeeManage: useAccessValue(roleModules, Access.EMPLOYEE_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'}>Karyawan</Typography>
      <Box mr={15} />
      <SearchEmployees {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <FilterEmployee {...props} />
      <Box mr={1} />
      <ExportEmployeeCsvButton {...props} />
      {access?.master?.employeeManage &&
        <>
          <Box mr={1} />
          <CreateEmployeeButton {...props} />
        </>
      }
    </Box>
  )
}

const DeleteEmployeeButton: React.FC<ComponentProps & {
  data: EmployeeType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.employee.clearStateDeleteEmployee()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.employee.deleteEmployee({id: data.id}).unwrap()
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
        title={'Anda yakin ingin menghapus Karyawan?'}
        message={'Menghapus karyawan akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const EmployeesTable: React.FC<ComponentProps> = ({router, ...props}) => {
  const statusNetwork = networkStatus()
  const [curPage, setCurPage] = React.useState(0)
  const context = useContext<EmployeeTableContextType>(EmployeeTableContext)
  const refreshTable = useRefreshTable(EmployeeTableContext)
  const query = createQueryTable<EmployeeType, EmployeePagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    name: context.state.params?.name,
    nip: context.state.params?.nip,
    typeEmployee: context.state.params?.typeEmployee,
    roleName: context.state.params?.roleName,
    phoneNumber: context.state.params?.phoneNumber,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    organizations: context?.state?.params?.organizations?.toString() || '',
    divisions: context?.state?.params?.divisions?.toString() || '',
    userIds: context?.state?.params?.userIds?.toString() || ''
  }, getEmployeePaging)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.employee.deleteStatus?.error as HTTPErrorType

  const openCloseEditState = React.useState(false)
  const [employeeDetail, setEmployeeDetail] = React.useState<null | EmployeeType>(null)
  const handleClickEdit = async (row: EmployeeType) => {
    try {
      const axr: ReturnType<System['ePlantation']['employee']['detail']> = props.dispatch.ePlantation.employee.getEmployeeDetail({userId: row.id}).unwrap()
      const employee = (await axr).data?.response
      if (employee) {
        setEmployeeDetail(employee)
        openCloseEditState[1](true)
      }
    } catch (e) {

    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      employeeManage: useAccessValue(roleModules, Access.EMPLOYEE_MANAGE),
    },
  }

  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin
  function getAccess(superAdmin: any) {
    if (isSuperAdmin) {
      return true
    } else if (superAdmin === isSuperAdmin) {
      if (access?.master?.employeeManage) {
        return true
      } else {
        return false
      }
    }
  }

  // React.useEffect(() => {
  //   return () => {
  //     setEmployeeDetail(null)
  //   }
  // }, [])


  useEffect(() => {
    refreshTable()
  }, [context?.state?.params?.organizations?.toString(), context?.state?.params?.divisions?.toString(), context?.state?.params?.userIds?.toString()])

  return (
    <>
      <Table
        Context={EmployeeTableContext}
        data={query}

        columns={[
          {
            render(row: EmployeeType) {
              return (
                <TableCard style={{width: 'auto'}}>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>NIP</Typography>
                    <Link href={routes.employees + `/${row.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.nip || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Nama</Typography>
                    <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>{row?.name || '-'}</Typography>
                    {/* <Link href={routes.employees + `/${row.id}`} className={'font-semibold no-underline'}>{row?.name || '-'}</Link> */}
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Alamat</Typography>
                    <BootstrapTooltip title={`${row?.address && row?.address.length > 11 ? row?.address : ''}`} placement="bottom-start" arrow>
                      <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>{row?.address && row?.address?.length > 11 ? row?.address?.substring(0, 11) + '...' : (row?.address?.substring(0, 11) || '-')}</Typography>
                    </BootstrapTooltip>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Jenis Kelamin</Typography>
                    <Typography className={'font-semibold'}>{(row?.gender === "L" ? 'Laki-laki' : 'Perempuan') || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Nomor Telepon</Typography>
                    <Typography className={'font-semibold'}>{row?.phoneNumber || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Peran</Typography>
                    <Typography className={'font-semibold'}>{row?.role?.name || '-'}</Typography>
                  </TableCardRow>
                  {getAccess(row?.role?.isSuperAdmin) &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton onClick={() => handleClickEdit(row)}>
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteEmployeeButton {...props} router={router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.employeeManage &&
        <CreateOrEditEmployeeDialog
          {...props}
          openCloseState={openCloseEditState}
          router={router}
          initEditValue={employeeDetail!}
          callback={() => {
            refreshTable()
            setEmployeeDetail(null)
          }}
          isEdit
        />
      }
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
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
          title={error?.message || 'Error'}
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
        title={'Karyawan berhasil dihapus!'}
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

const EmployeesScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<EmployeeType, Partial<EmployeePagingParams>>>({refreshKey: 0})

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      employeeRead: useAccessValue(roleModules, Access.EMPLOYEE_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.employeeRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.employeeRead])

  /**
   * Perform clean up after using context
   */
  useEffect(() => {
    // props.dispatch.ePlantation.employee.getEmployeePaging({ page: 0, limit: 100 })
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    access?.master?.employeeRead ?
      <EmployeeTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <EmployeesToolbar {...props} />
          <EmployeesTable {...props} />
        </Container>
      </EmployeeTableContext.Provider>
      :
      <></>
  )
}

export default EmployeesScreen