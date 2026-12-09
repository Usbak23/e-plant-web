import React, { useContext, useEffect, MouseEvent, ChangeEvent, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import SelectBox from '@app/presentation/components/select-box'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import ItemMaintenanceTableContext, { ItemMaintenanceTableContextType } from './context'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import { ItemMaintenancePagingParams, ItemMaintenanceParams, ItemMaintenanceType } from '@app/model/Maintenance'
import Button from '@mui/material/Button'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import IconButton from '@mui/material/IconButton'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import TableContainer from '@mui/material/TableContainer'
import { Theme } from '@mui/material/styles'
import makeStyles from "@mui/styles/makeStyles";
import TableBody from '@mui/material/TableBody'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Paper from '@mui/material/Paper'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import { getDateTimeWithMonths, monthList, monthListWithZero, rupiah } from '@app/presentation/utils/data'
import * as _ from 'lodash'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import EmptyStateModule from '@app/presentation/components/empty-state'
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import { Dialog, DialogContent, DialogTitle, InputAdornment, TextField } from '@mui/material'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import CloseIcon from '@mui/icons-material/Close';
import { EmptyState } from '@app/presentation/components/icons'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import Access from "@domain/utils/accesses";
import { useAccessValue } from "@domain/utils/hooks/access";
import FilterOrgDivItemCategoryMasterItemDialog from './_components/filter-org-div-item-ctgryItem-masterIte'
import { LoadingButton } from '@mui/lab'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import CreateOrEditItemMaintenanceDialog from './_components/create-or-edit-maintenance'
import routes from '@app/presentation/Routes'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  pageContent: {
    margin: theme.spacing(5),
    padding: theme.spacing(3)
  },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
}))


function MaintenanceDetail(props: any) {
  const classes = useStyles()
  const { onClose, selectedValue, open } = props;
  const handleClose = () => {
    onClose("");
  };
  const date = {
    year: selectedValue?.date?.split("-")[0],
    month: selectedValue?.date?.split("-")[1],
    day: selectedValue?.date?.split("-")[2],
  }
  const dateTitle = `${date?.day} ${monthListWithZero?.find((r) => r?.id === date?.month)?.value} ${date?.year}`
  return (
    <Dialog onClose={handleClose} open={open} fullWidth={true} maxWidth={'sm'}>
      <DialogTitle>
        <div className={"flex"}>
          <div style={{ flex: 1 }}>
            Rincian Biaya
          </div>
          <div onClick={handleClose}><CloseIcon /></div>
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <Typography className={classes.subContent}>{selectedValue?.name}</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <b>{selectedValue?.subActivity?.name} - {dateTitle}</b>
          </Grid>
          {selectedValue?.materials?.length ?
            <Grid item xs={12}>
              {/* @ts-ignore */}
              <TableContainer component={Paper}>
                <Table size="small" aria-label="simple table" style={{ position: "relative" }}>
                  <TableHead>
                    <TableRow sx={{ background: '#E5E5E5' }}>
                      <TableCell className={classes.th} rowSpan={2}>Nama Material</TableCell>
                      <TableCell className={classes.th} rowSpan={2}>Kuantitas</TableCell>
                      <TableCell className={classes.th} rowSpan={2}>Biaya per Satuan</TableCell>
                      <TableCell className={classes.th} rowSpan={2}>Total Biaya</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>

                    {selectedValue?.materials?.map((row: any, index: any) => {
                      return (
                        <TableRow
                          key={row?.id + `${index}`}
                          sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                        >
                          <TableCell className={classes.td} component="th" scope="row">
                            {row?.material?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td} component="th" scope="row">
                            {row?.qty || '-'}
                          </TableCell>
                          <TableCell className={classes.td} component="th" scope="row">
                            {rupiah.format(row?.price || '-')}
                          </TableCell>
                          <TableCell className={classes.td} component="th" scope="row">
                            {rupiah.format(row?.totalPrice || 0)}
                          </TableCell>
                        </TableRow>
                      )
                    })
                    }
                    <TableRow
                      sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                    >
                      <TableCell className={classes.th} colSpan={3} sx={{ background: '#E5E5E5' }}>
                        Total Biaya
                      </TableCell>
                      <TableCell className={classes.th} sx={{ background: '#E5E5E5' }}>
                        {rupiah.format(_.sumBy(selectedValue?.materials, 'totalPrice'))}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            :
            <div style={{ display: "flex", justifyContent: "center", width: "100%", flexDirection: "row" }}>
              <div style={{ textAlign: "center" }}>

                <EmptyState style={{ fontSize: 150 }} />
                <div><Typography variant="h3">{`Tidak ada data yang di tampilkan!`}</Typography></div>
                <div style={{ marginTop: "5px", textAlign: "center" }}><Typography variant="body1">Anda tidak memiliki data pada halaman ini.</Typography></div>
              </div>
            </div>
          }
        </Grid>
      </DialogContent>
    </Dialog>
  );
}

const SearchMaintainance: React.FC<ComponentProps> = (props) => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const refreshTable = useRefreshTable(ItemMaintenanceTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Kode Kegiatan', value: null },
    { label: 'Nama Kegiatan', value: null },
    { label: 'Nama Organisasi', value: null },
    { label: 'Nama Divisi', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        subActivityAccountNumber: (activeLabel === 'Kode Kegiatan') || (activeLabel === '') ? event.target.value : '',
        subActivityName: activeLabel === 'Nama Kegiatan' ? event.target.value : '',
        organizationName: activeLabel === 'Nama Organisasi' ? event?.target?.value : '',
        divisionName: activeLabel === 'Nama Divisi' ? event?.target?.value : ''
      },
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
        subActivityAccountNumber: advancedSearches.find((advanced) => advanced.label === 'Kode Kegiatan')?.value!,
        subActivityName: advancedSearches.find((advanced) => advanced.label === 'Nama Kegiatan')?.value!,
        organizationName: advancedSearches?.find((advanced) => advanced?.label === 'Nama Organisasi')?.value!,
        divisionName: advancedSearches?.find((advance) => advance?.label === 'Nama Divisi')?.value!
      }
    })
  }, [advancedSearches])


  return <SearchBox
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
          if (advanced.label === 'Kode Kegiatan') {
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
    }} />
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: ItemMaintenancePagingParams['sort']) => {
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
                onClick={() => handleClickItem('user_name:asc')}
                sx={{
                  backgroundColor: selected === 'user_name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Karyawan A-Z</Typography>
                {selected === 'user_name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_name:desc')}
                sx={{
                  backgroundColor: selected === 'user_name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Karyawan Z-A</Typography>
                {selected === 'user_name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemMaintenances_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemMaintenances_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemMaintenances_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'itemMaintenances_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemMaintenances_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemMaintenances_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemMaintenances_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'itemMaintenances_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const FilterBKMTraction: React.FC<ComponentProps & { organizations?: string[] }> = props => {
  const openCloseStateFilter = useState(false)
  const [openFilterDialog, setOpenFilterDialog] = openCloseStateFilter
  return (
    <>
      <Button onClick={() => setOpenFilterDialog(true)} className={'whitespace-nowrap px-8'}>Filter</Button>
      {
        <FilterOrgDivItemCategoryMasterItemDialog {...props} openCloseState={openCloseStateFilter} />
      }
    </>
  )
}

const ExportItemCheckupCSVButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const payloadParams: ItemMaintenanceParams = {
    organizationName: context?.state?.params?.organizationName,
    divisionName: context?.state?.params?.divisionName,
    subActivityName: context?.state?.params?.subActivityName,
    subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
    organizations: context?.state?.params?.organizations?.toString(),
    divisions: context.state?.params?.divisions?.toString(),
    categoryItems: context?.state?.params?.categoryItems?.toString(),
    masterItems: context?.state?.params?.masterItems?.toString(),
    items: context?.state?.params?.items?.toString(),
    sort: context?.state?.params?.sort,
  }

  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation?.item.maintenance.exportMaintenanceCsv({ ...payloadParams }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.item.maintenance.clearStateExportMaintenance()
    }
  }, [])
  return (
    <>
      <LoadingButton
        variant="contained"
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Maintenance?'}
        message={'Data Maintenance akan diekspor dalam format.csv'}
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

    </>
  )
}

const CreateItemMaintenanceButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const q = props.router.query as { id: string }
  const openCloseState = useState(false)
  const [open, setOpenDialog] = openCloseState
  async function getDataTable() {
    try {
      const params: any = {
        itemId: q?.id,
        subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
        subActivityName: context?.state?.params?.subActivityName,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `itemMaintenances_createdAt:desc`,
        page: context?.state?.params?.page || 0,
        year: context?.state?.params?.year || '',
        month: context?.state?.params?.month || ''
      }
      Object.keys(params).forEach(key => {
        if (params[key] === '') {
          delete params[key];
        }
      });
      await props.dispatch.ePlantation.item.maintenance.getItemMaintenancePaging(params).unwrap()
    } catch (e) {

    }
  }
  return (
    <React.Fragment>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Maintenance
      </Button>
      {
        open &&
        <CreateOrEditItemMaintenanceDialog
          {...props}
          key={open.toString()}
          callback={getDataTable}
          openCloseState={openCloseState}
          isEdit={false}
        />
      }
    </React.Fragment>
  )

}

const MaintenanceToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasManageAccess = useAccessValue(roleModules, Access.BKM_TRACTION_MAINTENANCE_MANAGE)
  return (
    <Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <div style={{ flex: 8 }}>
          <Typography variant={'h1'}>Maintenance</Typography>
        </div>
      </Box>
      <Box
        className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
      >
        <SearchMaintainance {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
        <Box mr={1} />
        <FilterBKMTraction {...props} />
        <Box mr={1} />
        <ExportItemCheckupCSVButton {...props} />
        {hasManageAccess &&
          <>
            <Box mr={1} />
            <CreateItemMaintenanceButton {...props} />
          </>}
      </Box>
    </Box>
  )
}

const ItemMaintenanceTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [curPage, setCurPage] = React.useState(0)
  const refreshTable = useRefreshTable(ItemMaintenanceTableContext)
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const classes = useStyles()
  const [selectRow, setSelectRow] = useState<ItemMaintenanceType | null>(null)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedDeleteRow, setSelectedDeleteRow] = React.useState<any>()
  const [dialogInfoAfterDelete, setDialogInfoAfterDelete] = React.useState<{ type: 'success' | 'info' | 'error' | 'idle', message: string }>({
    type: 'idle',
    message: ''
  })
  async function getDataTable() {
    try {
      await props?.dispatch?.ePlantation?.item?.maintenance.getItemMaintenancePaging({
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `user_name:asc`,
        subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
        subActivityName: context?.state?.params?.subActivityName,
        organizationName: context?.state?.params?.organizationName,
        divisionName: context?.state?.params?.divisionName,
        organizations: context?.state?.params?.organizations?.toString(),
        divisions: context?.state?.params?.divisions?.toString(),
        categoryItems: context?.state?.params?.categoryItems?.toString(),
        masterItems: context?.state?.params?.masterItems?.toString(),
        items: context?.state?.params?.items?.toString(),
      })
    } catch (e) {
      // setStateErrorGetData(e)
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasManageAccess = useAccessValue(roleModules, Access.BKM_TRACTION_MAINTENANCE_MANAGE)

  const { data, loading, error } = props?.db?.ePlantation?.itemMaintenance?.itemMaintenancePaging
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      getDataTable()
    }, 1000)
    return () => clearTimeout(delayDebounceFn)
  }, [context?.state?.params?.page,
  context?.state?.params?.limit,
  context?.state?.params?.sort,
  context?.state?.params?.subActivityAccountNumber,
  context?.state?.params?.organizationName,
  context?.state?.params?.divisionName,
  context?.state?.params?.subActivityName,
  context?.state?.params?.organizations?.toString(),
  context?.state?.params?.divisions?.toString(),
  context?.state?.params?.categoryItems?.toString(),
  context?.state?.params?.masterItems?.toString(),
  context?.state?.params?.items?.toString()])


  const isValidJsonString = (message: any) => {
    try {
      JSON.parse(message)
      return true
    } catch (e) {
      return false
    }
  }

  useEffect(() => {
    if (selectRow?.id && !openEdit) {
      setOpenEdit(true)
    }
  }, [selectRow])

  return (
    <>
      {
        data?.docs && data?.docs?.length > 0 ?
          <>
            <TableContainer component={Paper} className="my-5">
              <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
                <TableHead>
                  <TableRow sx={{ background: "#E5E5E5", }}>
                    <TableCell className={classes.th} rowSpan={2}>
                      Tanggal
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Waktu
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Kode Sub Aktivitas
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Nama Kegiatan
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Total Biaya
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Organisasi
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Divisi
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Karyawan
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={6}>
                      Aksi
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    data?.docs?.map((row: ItemMaintenanceType, index: number) => {
                      return (
                        <TableRow
                          key={row?.id + `--${index}`}
                          sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                        >
                          <TableCell className={classes.td}>
                            {getDateTimeWithMonths(row?.date)}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.time || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.subActivity?.accountNumber || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.subActivity?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {rupiah.format(row?.costService || 0)}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.item?.organization?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.division?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td} component="th" scope="row">
                            {row?.user?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td} >
                            <div className='flex'>
                              <div style={{ flex: 1 }}>
                                <IconButton onClick={() => {
                                  props.router?.push(routes.maintenance + `/${row?.id}`)
                                }}>
                                  <VisibilityOutlined />
                                </IconButton>
                              </div>
                              {
                                hasManageAccess && (
                                  <>
                                    <div style={{ flex: 1 }}>
                                      <IconButton onClick={async () => {
                                        try {
                                          const r = await props?.dispatch?.ePlantation?.item?.maintenance?.getItemMaintenanceDetail({ id: row?.id! }).unwrap()
                                          setSelectRow(r?.data?.response)
                                        } catch (error: any) {
                                          setDialogInfoAfterDelete(previousValue => {
                                            return {
                                              ...previousValue,
                                              type: 'error',
                                              message: error?.message || 'Gagal mengambil data!'
                                            }
                                          })
                                        }
                                      }}>
                                        <CreateOutlinedIcon />
                                      </IconButton>
                                    </div>
                                    <IconButton
                                      onClick={() => {
                                        setSelectedDeleteRow(row)
                                      }}
                                    >
                                      <DeleteOutlineOutlined />
                                    </IconButton>
                                  </>
                                )
                              }

                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  }
                  {
                    loading === true && (
                      <TableRow style={{ position: 'absolute', top: '50%', left: '50%' }}>
                        <TableCell className='text-center' colSpan={12}>
                          <CircularProgress
                            sx={{ position: 'absolute' }}
                          />
                        </TableCell>
                      </TableRow>
                    )
                  }
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              sx={{ marginTop: -3 }}
              {...props}
              component="div"
              rowsPerPageOptions={[
                { value: 10, label: '10' },
                { value: 20, label: '20' },
                { value: 30, label: '30' }
              ]}
              rowsPerPage={context?.state?.params?.limit || 10}
              count={data?.totalDocs || 0}
              page={curPage}
              onPageChange={(e, page) => {
                context?.updateContext({
                  ...context?.state,
                  params: {
                    ...context?.state?.params,
                    page: (page) + 1,
                  }
                })
                setCurPage(page)
              }}
              onRowsPerPageChange={(e) => {
                const val = e?.target?.value as string
                context.updateContext({
                  ...context?.state,
                  params: {
                    ...context?.state?.params,
                    limit: parseInt(val) || 0,
                    page: 1
                  }
                })
                setCurPage(0)
              }}
            />

            {!!selectRow?.id && hasManageAccess && <CreateOrEditItemMaintenanceDialog
              {...props}
              key={selectRow?.id}
              openCloseState={[openEdit, setOpenEdit]}
              initEditValue={selectRow!}
              isEdit={true}
              isDetail={true}
              callback={() => {
                refreshTable()
                getDataTable()
              }}
            />}

            {/* Confirmation Dialog confirmation */}
            {hasManageAccess && <ConfirmationDialog
              disableOuterClick
              open={selectedDeleteRow != undefined}
              title={'Anda yakin ingin menghapus Maintenance?'}
              message={'Menghapus Maintenance akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
              variant={'error'}
              onClickOuterDialog={() => {
                setSelectedDeleteRow(undefined)
              }}
              primaryButtonProps={{
                label: 'Hapus',
                onClick: async () => {
                  try {
                    await props.dispatch.ePlantation.item.maintenance.deleteItemMaintenance({ id: selectedDeleteRow?.id }).unwrap()
                    setSelectedDeleteRow(undefined)
                    setDialogInfoAfterDelete(previousValue => {
                      return {
                        ...previousValue,
                        type: 'success',
                        message: 'Maintenance berhasil dihapus'
                      }
                    })
                  } catch (e: any) {
                    const isValidJson = isValidJsonString(e?.message)
                    setSelectedDeleteRow(undefined)
                    if (isValidJson) {
                      const parsed = JSON.parse(e?.message)
                      setDialogInfoAfterDelete(previousValue => {
                        return {
                          ...previousValue,
                          type: 'error',
                          message: parsed?.message || 'Gagal menghapus Maintenance'
                        }
                      })
                    } else {
                      setDialogInfoAfterDelete(previousValue => {
                        return {
                          ...previousValue,
                          type: 'error',
                          message: 'Gagal menghapus Maintenance'
                        }
                      })
                    }

                  }
                }
              }}
              secondaryButtonProps={{
                label: 'Batal',
                variant: 'outlined',
                onClick(): void | Promise<void> {
                  setSelectedDeleteRow(undefined)
                }
              }}
            />}

            {/* Confirmation Dialog Success, Failed */}
            <ConfirmationDialog
              disableOuterClick
              variant={dialogInfoAfterDelete.type == 'error' ? 'error' : dialogInfoAfterDelete.type == 'idle' ? 'info' : 'success'}
              title={dialogInfoAfterDelete?.message}
              open={dialogInfoAfterDelete.type != 'idle'}
              onClickOuterDialog={() => {
                setSelectedDeleteRow(undefined)
                refreshTable()
                getDataTable()
                setDialogInfoAfterDelete(prev => {
                  return {
                    ...prev,
                    type: 'idle',
                    message: ''
                  }
                })
              }}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  setSelectedDeleteRow(undefined)
                  refreshTable()
                  getDataTable()
                  setDialogInfoAfterDelete(prev => {
                    return {
                      ...prev,
                      type: 'idle',
                      message: ''
                    }
                  })
                }
              }}
            />


          </>
          :
          <>
            {
              loading
                ?
                <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
                  <CircularIndeterminate />
                </Box>
                :
                <EmptyStateModule orgName='Maintenance' moduleName='Maintenance' {...props} />
            }
          </>
      }
    </>
  )
}

const Maintenance: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<ItemMaintenanceType, Partial<ItemMaintenancePagingParams>>>({ refreshKey: 0 })
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasReadAccess = useAccessValue(roleModules, Access.BKM_TRACTION_MAINTENANCE_READ)

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  useEffect(() => {
    if (roleModules) {
      if (!hasReadAccess) {
        props?.router?.replace("/404")
      }
    }

  }, [hasReadAccess, roleModules])


  return (
    <>
      <Container maxWidth={false}>
        <ItemMaintenanceTableContext.Provider value={{ state, updateContext }}>
          <MaintenanceToolbar {...props} />
          <ItemMaintenanceTable {...props} />
        </ItemMaintenanceTableContext.Provider>
      </Container>
    </>
  )
}

export default Maintenance