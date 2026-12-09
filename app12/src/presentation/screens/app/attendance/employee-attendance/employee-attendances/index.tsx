import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType } from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import { TableState } from '@domain/utils/hooks/material-table'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import CreateOrEditAttendanceDialog
  from '@presentation/screens/app/attendance/employee-attendance/employee-attendances/_components/create-or-edit-dialog'
import React, { ChangeEvent, MouseEvent, useContext, useEffect } from 'react'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import Typography from '@mui/material/Typography';
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import AttendanceTableContext, { AttendanceTableContextType } from './context'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import { EmptyState } from '@app/presentation/components/icons'
import { AttendancePagingParams, AttendanceType, EmployeesAttendanceType } from '@app/model/Attendance'
import UploadDialog from '@presentation/screens/app/attendance/employee-attendance/employee-attendances/_components/upload-dialog'
import { getDateTimeArrayIndo } from '@app/presentation/utils/data'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
}))

const CreateAttendanceButton: React.FC<ComponentProps> = props => {
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const openCloseState = React.useState(false)
  const q = props?.router?.query as { id: string, dateAttendance: string }
  const [open, setOpenDialog] = openCloseState
  async function getDataTable() {
    await props.dispatch.ePlantation.attendance.getAttendanceList({ divisionId: context?.state?.params?.division, date: q?.dateAttendance, sort: context?.state?.params?.sort, nip: context?.state?.params?.nip, name: context?.state?.params?.name, role: context?.state?.params?.role, type: context?.state?.params?.type }).unwrap()
  }
  return (
    <>
      <Button disabled={!context?.state?.params?.division} onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Karyawan
      </Button>
      <CreateOrEditAttendanceDialog
        {...props}
        openCloseState={openCloseState}
        callback={getDataTable}
      />
    </>
  )
}
const UploadAttendanceButton: React.FC<ComponentProps> = props => {
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button disabled={!context?.state?.params?.division} onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Unggah Absensi
      </Button>
      <UploadDialog
        {...props}
        openCloseState={openCloseState}
      />
    </>
  )
}
const EmptyDataComp: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const q = props.router?.query as { id: string, dateAttendance: string }
  const orgName = props.db.ePlantation.organization.organizationDetail.data || ""
  const dateText = q?.dateAttendance ? getDateTimeArrayIndo(q?.dateAttendance) : ""
  return (
    <div>
      <div className={s.emptyWrapper}>
        <div className="mb-4">
          <EmptyState style={{ fontSize: 250 }} />
        </div>
        <div style={{ fontSize: "24px" }}><Typography variant="h2">Tidak ada data yang di tampilkan!</Typography></div>
        <div style={{ marginTop: "5px", textAlign: "center" }}><Typography variant="body1">Anda tidak memiliki data {`${orgName.name || ""} - ${dateText[1] || ""}`} pada halaman ini.<br />Pilih Divisi atau buat data baru.</Typography></div>
      </div>
    </div>
  )
}

const SearchDivision: React.FC<ComponentProps> = props => {
  const [selectedDivision, setSelectedDivision] = React.useState("")
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const q = props.router?.query as { id: string }
  const divisionOptions = useDivisionOptions({ organization: q?.id || "" })
  const loadingGetListDiv = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)
  useEffect(() => {
    if (selectedDivision === '' || selectedDivision === undefined || selectedDivision === null) {
      props.dispatch.ePlantation.attendance.clearStateListAttandance()
    }
  }, [selectedDivision])
  return (
    <div style={{ marginTop: '-6px' }}>
      <AutocompleteSingleBoxed
        id={'division'}
        name={'division'}
        loading={loadingGetListDiv}
        label={'Divisi'}
        placeholder={'Pilih Divisi'}
        isOptionEqualToValue={(option, value) => option.value === value.value}
        getOptionLabel={(option) => option.value}
        onChange={(event, value) => {
          const v = value?.value as string
          context.updateContext({
            ...context.state,
            params: {
              ...context.state?.params,
              division: value?.value
            }
          })
          setSelectedDivision(v)
        }}
        options={divisionOptions}
        fullWidth
      />
    </div>
  )
}
const SearchAttendance: React.FC<ComponentProps> = props => {
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const q = props?.router?.query as { id: string, dateAttendance: string }
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'NIP Karyawan', value: null },
    { label: 'Nama Karyawan', value: null },
    { label: 'Peran Karyawan', value: null },
    { label: 'Tipe Absen', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        nip: (activeLabel === 'NIP Karyawan') || (activeLabel === '') ? event.target.value : '',
        name: activeLabel === 'Nama Karyawan' ? event.target.value : '',
        role: activeLabel === 'Peran Karyawan' ? event.target.value : '',
        type: activeLabel === 'Tipe Absen' ? event.target.value : '',
      }
    })
  }
  async function getDataTable() {
    await props.dispatch.ePlantation.attendance.getAttendanceList({ divisionId: context?.state?.params?.division, date: q?.dateAttendance, sort: context?.state?.params?.sort, nip: context?.state?.params?.nip, name: context?.state?.params?.name, role: context?.state?.params?.role, type: context?.state?.params?.type }).unwrap()
  }
  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    getDataTable()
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
        nip: advancedSearches.find((advanced) => advanced.label === 'NIP Karyawan')?.value!,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Karyawan')?.value!,
        role: advancedSearches.find((advanced) => advanced.label === 'Peran Karyawan')?.value!,
        type: advancedSearches.find((advanced) => advanced.label === 'Tipe Absen')?.value!,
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

        // default search
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'NIP Karyawan') {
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
        setTimeout(getDataTable, 200)
      }}
    />
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: AttendancePagingParams['sort']) => {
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
                onClick={() => handleClickItem('user.name:asc')}
                sx={{
                  backgroundColor: selected === 'user.name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user.name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Karyawan A-Z</Typography>
                {selected === 'user.name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user.name:desc')}
                sx={{
                  backgroundColor: selected === 'user.name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user.name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Karyawan Z-A</Typography>
                {selected === 'user.name:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const DeleteAttendanceButton: React.FC<ComponentProps & {
  data: EmployeesAttendanceType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.attendance.clearStateDeleteAttendance()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.attendance.deleteAttendance({ id: data?.id! }).unwrap()
      props.openCloseSuccess[1](true)
      setOpenDialog(false)
    } catch (e) {
      setDialogError(true)
      setOpenDialog(false)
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
        title={'Anda yakin ingin menghapus Absensi?'}
        message={'Menghapus Absensi akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const AttendancesToolbar: React.FC<ComponentProps> = props => {
  const q = props.router?.query as { id: string, dateAttendance?: string }
  const dateText = q?.dateAttendance ? getDateTimeArrayIndo(q?.dateAttendance) : ""
  const orgName = props.db.ePlantation.organization.organizationDetail.data || ""

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    employeeAttendance: {
      employeeAttendanceManage: useAccessValue(roleModules, Access.EMPLOYEE_ATTENDANCE_MANAGE),
    },
  }
  return (
    <Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <div style={{ flex: 8 }}>
          <Typography variant={'h2'}>Absensi {`${orgName.name || ""} - ${dateText[1] || ""}` || ""}</Typography>
        </div>
      </Box>
      <Box className={'flex items-center'}>
        <Box className='flex-1'>
          <SearchDivision {...props} />
        </Box>
        <Box mr={1} />
        {access?.employeeAttendance?.employeeAttendanceManage &&
          <>
            <Box className='mt-4'>
              <CreateAttendanceButton {...props} />
            </Box>
            <Box mr={1} />
            <Box className='mt-4'>
              <UploadAttendanceButton {...props} />
            </Box>
          </>
        }
      </Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <SearchAttendance {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
      </Box>
    </Box>
  )
}

const AttendanceTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const s = useStyles()
  const q = router?.query as { id: string, dateAttendance: string }
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const error = props.db.ePlantation.attendance.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  async function getDataTable() {
    await props.dispatch.ePlantation.attendance.getAttendanceList({
      divisionId: context?.state?.params?.division,
      date: q?.dateAttendance,
      sort: context?.state?.params?.sort,
      nip: context?.state?.params?.nip,
      name: context?.state?.params?.name,
      role: context?.state?.params?.role,
      type: context?.state?.params?.type
    }).unwrap()
  }
  const { data, loading } = props.db?.ePlantation?.attendance?.attendancesList
  const dateText = q?.dateAttendance ? getDateTimeArrayIndo(q?.dateAttendance) : ""
  useEffect(() => {
    const delaybounce = setTimeout(() => {
      if (context?.state?.params?.division) {
        getDataTable()
      }
    }, 2000)

    return () => clearTimeout(delaybounce)

  }, [context?.state?.params?.division,
  context?.state?.params?.sort,
  context?.state?.params?.nip,
  context?.state?.params?.name,
  context?.state?.params?.role,
  context?.state?.params?.type])
  return (
    context?.state?.params?.division ?
      data &&
        data.attendanceEmployees && data?.attendanceEmployees?.length > 0 ?
        <>
          <TableContainer component={Paper} >
            <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
              <TableHead >
                <TableRow sx={{ background: "#E5E5E5", }}>
                  <TableCell className={s.th} rowSpan={2}>NIP</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Nama</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Peran</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Tanggal</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Jam Kerja</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Scan Masuk</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Scan Pulang</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Aksi</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Keterangan</TableCell>
                </TableRow>
              </TableHead>
              <TableBody >
                {
                  data?.attendanceEmployees?.map((row: EmployeesAttendanceType, i: any) => (
                    <TableRow
                      key={row?.user?.id! + `${i}`}
                      sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                    >
                      <TableCell className={s.td} component="th" scope="row">
                        {row?.user?.nip}
                      </TableCell>
                      <TableCell className={s.td} >{row?.user?.name}</TableCell>
                      <TableCell className={s.td} >{row?.role?.name}</TableCell>
                      <TableCell className={s.td} >{dateText[1] || ""}</TableCell>
                      <TableCell className={s.td} >{row?.workingHoursAdjBreak}</TableCell>
                      <TableCell className={s.td} >{row?.in}</TableCell>
                      <TableCell className={s.td} >{row?.out}</TableCell>
                      <TableCell className={s.td} >
                        <DeleteAttendanceButton
                          {...props}
                          router={router}
                          data={row}
                          openCloseError={openCloseDeleteError}
                          openCloseSuccess={openCloseDeleteSuccess}
                        />
                      </TableCell>
                      <TableCell className={s.td} >{row?.type}</TableCell>
                    </TableRow>
                  ))
                }
                {
                  loading && (
                    <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
                      <TableCell className={'text-center'} colSpan={12} >
                        <CircularIndeterminate />
                      </TableCell>
                    </TableRow>
                  )
                }
              </TableBody>
            </Table>
          </TableContainer>
          {statusNetwork === 'Offline' ?
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity || 'error'}
              open={openCloseDeleteError[0]}
              title={'Periksa internet atau server anda'}
              message={error?.errorDetail?.message || '-'}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => openCloseDeleteError[1](false)
              }}
            />
            :
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity || 'error'}
              open={openCloseDeleteError[0]}
              title={error?.errorDetail?.title || 'Error'}
              message={error?.errorDetail?.message || '-'}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => openCloseDeleteError[1](false)
              }}
            />
          }
          <ConfirmationDialog
            disableOuterClick
            variant={'success'}
            open={openCloseDeleteSuccess[0]}
            title={'Absen berhasil dihapus!'}
            onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                getDataTable()
                openCloseDeleteSuccess[1](false)
                if (error?.code === 403 || error?.message === "you're not allowed to access") {
                  router?.replace("/404")
                }
              }
            }}
          />
        </>
        :
        <>
          {
            loading ?
              <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
                <CircularIndeterminate />
              </Box>
              :
              <EmptyDataComp {...props} router={router} />
          }
        </>
      :
      <>
        {
          loading ?
            <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
              <CircularIndeterminate />
            </Box>
            :
            <EmptyDataComp {...props} router={router} />
        }
      </>
  )
}

const AttendancesScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<AttendanceType, Partial<AttendancePagingParams>>>({ refreshKey: 0 })
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    employeeAttendance: {
      employeeAttendanceRead: useAccessValue(roleModules, Access.EMPLOYEE_ATTENDANCE_READ),
    },
  }
  useEffect(() => {
    if (access?.employeeAttendance?.employeeAttendanceRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.employeeAttendance?.employeeAttendanceRead])
  /**
   * Perform clean up after using context
   */
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.employeeAttendance?.employeeAttendanceRead ?
      <Container maxWidth={false}>
        <AttendanceTableContext.Provider value={{ state, updateContext }}>
          <AttendancesToolbar {...props} />
          <AttendanceTable {...props} />
        </AttendanceTableContext.Provider>
      </Container>
      :
      <></>
  )
}

export default AttendancesScreen