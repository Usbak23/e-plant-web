import React, {useContext, useEffect, MouseEvent, ChangeEvent, useState} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import SelectBox from '@app/presentation/components/select-box'
import {TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import ItemMaintenanceTableContext, {ItemMaintenanceTableContextType} from './context'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import {ItemMaintenancePagingParams, ItemMaintenanceType} from '@app/model/Maintenance'
import Button from '@mui/material/Button'
import CreateOrEditItemMaintenanceVehicleDialog from './_components/create-edit-dialog-maintenance'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import IconButton from '@mui/material/IconButton'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType'
import TableContainer from '@mui/material/TableContainer'
import {Theme} from '@mui/material/styles'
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
import {getDateTimeWithMonths, monthList, monthListWithZero, rupiah} from '@app/presentation/utils/data'
import * as _ from 'lodash'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import EmptyStateModule from '@app/presentation/components/empty-state'
import {LocalizationProvider, MobileDatePicker} from '@mui/lab'
import {Dialog, DialogContent, DialogTitle, InputAdornment, TextField} from '@mui/material'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import CloseIcon from '@mui/icons-material/Close';
import {EmptyState} from '@app/presentation/components/icons'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import Access from "@domain/utils/accesses";
import {useAccessValue} from "@domain/utils/hooks/access";

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  pageContent: {
    margin: theme.spacing(5),
    padding: theme.spacing(3)
  },
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},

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

const SearchMaintainance: React.FC<ComponentProps> = props => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const refreshTable = useRefreshTable(ItemMaintenanceTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'Kode Kegiatan', value: null},
    {label: 'Nama Kegiatan', value: null},
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        subActivityAccountNumber: (activeLabel === 'Kode Kegiatan') || (activeLabel === '') ? event.target.value : '',
        subActivityName: activeLabel === 'Nama Kegiatan' ? event.target.value : '',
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
        subActivityAccountNumber: advancedSearches.find((advanced) => advanced.label === 'Kode Kegiatan')?.value!,
        subActivityName: advancedSearches.find((advanced) => advanced.label === 'Nama Kegiatan')?.value!,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Kode Kegiatan')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Nama Kegiatan')?.value
  ])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      isItemDetail={true}
      advancedSearches={advancedSearches}
      onHitEnter={(event) => {
        // @ts-ignore
        const value = event?.target?.value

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


const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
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
                <Typography sx={{color: 'inherit'}}>Nama Karyawan A-Z</Typography>
                {selected === 'user_name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_name:desc')}
                sx={{
                  backgroundColor: selected === 'user_name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Nama Karyawan Z-A</Typography>
                {selected === 'user_name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemMaintenances_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemMaintenances_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemMaintenances_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                {selected === 'itemMaintenances_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemMaintenances_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemMaintenances_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemMaintenances_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Diubah</Typography>
                {selected === 'itemMaintenances_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const CreateItemMaintenanceButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const q = props.router.query as {id: string}
  const openCloseState = useState(false)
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
  const [open, setOpenDialog] = openCloseState
  const {data, error, loading} = props.db.ePlantation?.item?.itemDetail
  return (
    <React.Fragment>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Maintenance
      </Button>
      {
        open === true && data !== null &&
        <CreateOrEditItemMaintenanceVehicleDialog
          {...props}
          callback={getDataTable}
          organizationId={data?.organization?.id}
          openCloseState={openCloseState}
          itemName={data?.name}
          personResponsible={data?.personResponsible?.name}
          isEdit={false}
        />
      }
    </React.Fragment>
  )

}


const DeleteMaintenenceButton: React.FC<
  ComponentProps & {
    data: ItemMaintenanceType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
    callback?: () => void
  }
> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.item.maintenance.clearStateDeleteItemMaintenance()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.item.maintenance.deleteItemMaintenance({id: data.id})?.unwrap()
      props.openCloseSuccess[1](true)
      if (props?.callback)
        props?.callback()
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
        title={`Anda yakin ingin menghapus data Maintenance?`}
        message={
          'Menghapus Maintenance akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
        }
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
    </div>
  )
}

const TableMaintenance: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const classes = useStyles()
  const error = props.db.ePlantation.itemMaintenance?.deleteStatus?.error as HTTPErrorType
  const [currPage, setCurrPage] = useState(0)
  const {data, loading} = props.db.ePlantation.itemMaintenance?.itemMaintenancePaging
  const dataItemDetail = props.db.ePlantation?.item?.itemDetail

  const q = props.router.query as {id: string}
  const refreshTable = useRefreshTable(ItemMaintenanceTableContext)
  const [openDialogDetail, setOpenDialogDetail] = React.useState(false)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const [selectedRow, selectRow] = React.useState<any>()
  const [open, setOpenDialog] = React.useState(false)
  const [errorRes, setErrorRes] = useState(false)

  const handleClickOpen = () => {
    setOpenDialogDetail(!openDialogDetail);
  };

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }

  async function getDataTable() {
    try {
      const params: any = {
        itemId: q?.id,
        subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
        subActivityName: context?.state?.params?.subActivityName,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `itemMaintenances_createdAt:desc`,
        page: context?.state?.params?.page || currPage,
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
      setErrorRes(true)
    }
  }
  useEffect(() => {
    const delayBounceFn = setTimeout(() => {
      if (q?.id) {
        getDataTable()
      }
    }, 1000)
    return () => clearTimeout(delayBounceFn)
  }, [
    q?.id,
    context?.state?.params?.subActivityAccountNumber,
    context?.state?.params?.subActivityName,
    context?.state?.params?.sort,
    context?.state?.params?.page,
    context?.state?.params?.limit || 10,
    context.state.params?.year,
    context.state.params?.month,
  ])

  return (
    data?.docs && data?.docs?.length > 0 ?
      < React.Fragment >
        <div style={{display: 'grid'}}>
          {/* @ts-ignore */}
          <TableContainer component={Paper}>
            <Table size="small" aria-label="simple table" style={{position: "relative"}}>
              <TableHead>
                <TableRow sx={{background: '#E5E5E5'}}>
                  <TableCell className={classes.th} rowSpan={2}>Tanggal</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Waktu</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Kode Kegiatan</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Nama Kegiatan</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Keterangan</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Total Biaya</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Rinciaan Biaya</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Karyawan</TableCell>
                  {access?.master?.toolAndEquipmentManage &&
                    <TableCell className={classes.th} rowSpan={1}>Aksi</TableCell>
                  }
                </TableRow>
              </TableHead>
              <TableBody>
                {
                  data?.docs?.map((row: ItemMaintenanceType, index: any) => {
                    return (
                      <TableRow
                        key={row?.id + `${index}`}
                        sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                      >
                        <TableCell className={classes.td} component="th" scope="row">
                          {getDateTimeWithMonths(row?.date) || '-'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.time || '-'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.subActivity?.accountNumber || '-'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.subActivity?.name || '-'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {/* @ts-ignore */}
                          {row?.description || '-'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {'Total Biaya'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row"
                          sx={{color: "#F0B10D", cursor: "pointer"}}
                          onClick={async () => {
                            const r = await props?.dispatch?.ePlantation?.item?.maintenance?.getItemMaintenanceDetail({id: row?.id})?.unwrap()
                            selectRow(r?.data?.response)
                            setOpenDialogDetail(true)
                          }}
                        >
                          {'Rincian Biaya'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.user?.name || '-'}
                        </TableCell>
                        {access?.master?.toolAndEquipmentManage &&
                          <TableCell className={classes.td}>
                            <div className="flex">
                              <div style={{flex: 1}}>
                                <DeleteMaintenenceButton
                                  {...props}
                                  router={props.router}
                                  data={row}
                                  openCloseError={openCloseDeleteError}
                                  openCloseSuccess={openCloseDeleteSuccess}
                                />
                              </div>
                              <div style={{flex: 1}}>
                                <IconButton
                                  onClick={async () => {
                                    const r = await props?.dispatch?.ePlantation?.item?.maintenance?.getItemMaintenanceDetail({id: row?.id})?.unwrap()
                                    selectRow(r?.data?.response)
                                    setOpenDialog(true)
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                              </div>
                            </div>
                          </TableCell>
                        }
                      </TableRow>
                    )
                  })
                }
                {
                  loading === true && (
                    <TableRow style={{position: "absolute", top: "50%", left: "50%"}}>
                      <TableCell className={'text-center'} colSpan={12} >
                        <CircularProgress sx={{
                          position: 'absolute',
                        }}
                        />
                      </TableCell>
                    </TableRow>
                  )
                }
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            sx={{marginTop: 0}}
            {...props}
            component="div"
            rowsPerPageOptions={[
              {value: 10, label: "10"},
              {value: 20, label: "20"},
              {value: 30, label: "30"},
            ]}

            rowsPerPage={context?.state?.params?.limit || 10}
            count={data?.totalDocs || 0}
            page={currPage}
            onPageChange={(e, page) => {
              context.updateContext({
                ...context.state,
                params: {
                  ...context.state?.params,
                  page: (page) + 1,
                }
              })
              setCurrPage(page)
            }}
            onRowsPerPageChange={(e) => {
              const val = e?.target?.value as string
              context.updateContext({
                ...context.state,
                params: {
                  ...context.state?.params,
                  limit: _.parseInt(val) || 0,
                  page: 1
                }
              })
              setCurrPage(0)
            }}
          />
          <CreateOrEditItemMaintenanceVehicleDialog
            {...props}
            openCloseState={[open, setOpenDialog]}
          />
          <CreateOrEditItemMaintenanceVehicleDialog
            {...props}
            isEdit={true}
            isDetail={true}
            initEditValue={selectedRow!}
            callback={getDataTable}
            organizationId={dataItemDetail?.data?.organization?.id}
            openCloseState={[open, setOpenDialog]}
            itemName={dataItemDetail?.data?.name}
            personResponsible={dataItemDetail?.data?.personResponsible?.name}
          />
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
                }
              }}
            />
            :
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity || 'error'}
              open={openCloseDeleteError[0]}
              title={error?.errorDetail?.title || error?.message || 'Error'}
              message={error?.errorDetail?.message || ''}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  openCloseDeleteError[1](false)
                }
              }}
            />
          }
          <ConfirmationDialog
            disableOuterClick
            variant={'success'}
            open={openCloseDeleteSuccess[0]}
            title={'Maintenance berhasil dihapus!'}
            onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                getDataTable()
                openCloseDeleteSuccess[1](false)
              }
            }}
          />
          <MaintenanceDetail
            selectedValue={selectedRow!}
            open={openDialogDetail}
            onClose={handleClickOpen}
          />
        </div>
      </React.Fragment >
      :
      <>
        {
          loading ?
            <Box style={{alignItems: "center", display: "flex", justifyContent: "center"}}>
              <CircularIndeterminate />
            </Box>
            :
            <EmptyStateModule orgName="Maintenance" moduleName="Maintenance" {...props} />
        }
      </>
  )
}

function MaintenanceDetail(props: any) {
  const classes = useStyles()
  const {onClose, selectedValue, open} = props;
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
          <div style={{flex: 1}}>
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
                <Table size="small" aria-label="simple table" style={{position: "relative"}}>
                  <TableHead>
                    <TableRow sx={{background: '#E5E5E5'}}>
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
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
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
                      sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                    >
                      <TableCell className={classes.th} colSpan={3} sx={{background: '#E5E5E5'}}>
                        Total Biaya
                      </TableCell>
                      <TableCell className={classes.th} sx={{background: '#E5E5E5'}}>
                        {rupiah.format(_.sumBy(selectedValue?.materials, 'totalPrice'))}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            :
            <div style={{display: "flex", justifyContent: "center", width: "100%", flexDirection: "row"}}>
              <div style={{textAlign: "center"}}>

                <EmptyState style={{fontSize: 150}} />
                <div><Typography variant="h3">{`Tidak ada data yang di tampilkan!`}</Typography></div>
                <div style={{marginTop: "5px", textAlign: "center"}}><Typography variant="body1">Anda tidak memiliki data pada halaman ini.</Typography></div>
              </div>
            </div>
          }
        </Grid>
      </DialogContent>
    </Dialog>
  );
}

const MonthYearFilter: React.FC<ComponentProps> = props => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const [date, setDate] = React.useState({
    date: null,
    dateString: '',
  })
  const [month, setMonth] = React.useState({
    id: "",
    value: "",
  })

  React.useEffect(() => {
    if (month) {
      context.updateContext({
        ...context.state,
        refreshKey: context.state.refreshKey + 1,
        params: {
          year: date?.dateString,
          month: month?.id
        }
      })
    }
  }, [month, date])

  return (
    <Grid container spacing={1} >
      <Grid item xs={6} md={6}>
        <SelectBox
          id="month"
          name='month'
          onChange={(e) => {
            const v = e?.target?.value as string
            if (v) {
              const monthNumber = monthList?.find((x: any) => x?.displayValue === v)?.id
              setMonth({...month, id: monthNumber!, value: v})
            } else {
              setMonth({...month, id: '', value: ''})
            }
          }}
          size='small'
          value={month?.value}
          options={monthList}
          placeholder={'Pilih Bulan'}
        />
      </Grid>
      <Grid item xs={6} md={6}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <MobileDatePicker
            value={date?.date}
            views={['year']}
            clearable
            clearText="Reset"
            onChange={(newValue) => {
              new Date().toJSON()
              if (newValue) {
                // @ts-ignore
                const dateString = newValue.getFullYear()?.toString()
                setDate({...date, date: newValue, dateString: dateString})
              } else {
                // @ts-ignore
                setDate({date: null, dateString: ""})
              }
            }}
            inputFormat="yyyy"
            renderInput={(params) =>
              <TextField
                size='small'
                disabled
                name="date" {...params}
                placeholder={'Pilih Tahun'}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <InputAdornment position={'end'}>
                      <TodayIcon />
                    </InputAdornment>
                  )
                }}
                InputLabelProps={{shrink: true}}
              />
            }
          />
        </LocalizationProvider>
      </Grid>
    </Grid>
  )
}

const MaintenanceToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Box sx={{flex: "auto", minWidth: 400, marginRight: 1, marginTop: "-20px"}}>
        <MonthYearFilter {...props} />
      </Box>
      <SearchMaintainance {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      {access?.master?.toolAndEquipmentManage &&
        <CreateItemMaintenanceButton {...props} />
      }
    </Box>
  )
}

const Maintenance: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<ItemMaintenanceType, Partial<ItemMaintenancePagingParams>>>({refreshKey: 0})

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])
  return (
    <>
      <Container maxWidth={false}>
        <ItemMaintenanceTableContext.Provider value={{state, updateContext}}>
          <MaintenanceToolbar {...props} />
          <TableMaintenance {...props} />
        </ItemMaintenanceTableContext.Provider>
      </Container>
    </>
  )
}

export default Maintenance