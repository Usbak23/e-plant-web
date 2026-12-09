import React, {useContext, useEffect, MouseEvent, ChangeEvent, useState, } from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import ItemCheckupTableContext, {ItemCheckupTableContextType} from './context'
import SelectBox from '@app/presentation/components/select-box'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import {getDateTimeWithMonths, monthList} from '@app/presentation/utils/data'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import TextField from '@mui/material/TextField'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import {ItemCheckupPagingParams, ItemCheckupType} from '@app/model/CheckupItem'
import CreateOrEditItemCheckupVehicleDialog from './_components/create-or-edit-vehicle-checkup'
import TableBody from '@mui/material/TableBody'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Paper from '@mui/material/Paper'
import {HTTPErrorType} from '@app/model/ResponseType'
import TableContainer from '@mui/material/TableContainer'
import {Theme} from '@mui/material/styles'
import makeStyles from "@mui/styles/makeStyles";
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import IconButton from '@mui/material/IconButton'
import ConfirmationDialog from '@components/confirmation-dialog'
import * as _ from 'lodash'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import CloseIcon from '@mui/icons-material/Close';
import CircularProgress from '@mui/material/CircularProgress'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import EmptyStateModule from '@app/presentation/components/empty-state'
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

const CreateItemCheckButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const q = props.router.query as {id: string}
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const {data, error, loading} = props.db.ePlantation?.item?.itemDetail

  async function getDataTable() {
    const params: any = {
      itemId: q?.id,
      subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
      subActivityName: context?.state?.params?.subActivityName,
      limit: context?.state?.params?.limit || 10,
      sort: context?.state?.params?.sort || `itemCheckups_createdAt:desc`,
      page: context?.state?.params?.page || 0,
      year: context?.state?.params?.year || '',
      month: context?.state?.params?.month || ''
    }
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key];
      }
    });
    try {
      await props.dispatch.ePlantation.item.checkUp.getItemCheckupPaging(params).unwrap()
    } catch (e) {
      // setErrorRes(true)

    }
  }

  return (
    <React.Fragment>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Aktivitas Harian
      </Button>
      {
        open === true && data !== null &&
        <CreateOrEditItemCheckupVehicleDialog
          {...props}
          openCloseState={openCloseState}
          callback={getDataTable}
          organizationId={data.organization?.id}
          bbmBase={data?.bbmBase}
          personResponsible={data?.personResponsible?.name}
          isEdit={false}
        />
      }
    </React.Fragment>
  )

}

const SearchItemCheckup: React.FC<ComponentProps> = props => {
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const refreshTable = useRefreshTable(ItemCheckupTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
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
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: ItemCheckupPagingParams['sort']) => {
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
                <Typography sx={{color: 'inherit'}}>Nama Penanggung Jawab A-Z</Typography>
                {selected === 'user_name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_name:desc')}
                sx={{
                  backgroundColor: selected === 'user_name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Nama Penanggung Jawab Z-A</Typography>
                {selected === 'user_name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemCheckups_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemCheckups_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemCheckups_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                {selected === 'itemCheckups_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemCheckups_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemCheckups_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemCheckups_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Diubah</Typography>
                {selected === 'itemCheckups_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const MonthYearFilter: React.FC<ComponentProps> = props => {
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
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

const CheckUpToolbar: React.FC<ComponentProps> = props => {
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
      <SearchItemCheckup {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      {access?.master?.toolAndEquipmentManage &&
        <CreateItemCheckButton {...props} />
      }
    </Box>
  )
}

const DeleteCheckupButton: React.FC<
  ComponentProps & {
    data: ItemCheckupType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
    callback?: () => void
  }
> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.item.checkUp.clearStateDeleteItemCheckup()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.item.checkUp.deleteItemCheckup({id: data.id}).unwrap()
      if (props?.callback)
        props?.callback()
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
        title={`Anda yakin ingin menghapus data Aktivitas Harian?`}
        message={
          'Menghapus Aktivitas Harian akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const TableCheckup: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const refreshTable = useRefreshTable(ItemCheckupTableContext)
  const classes = useStyles()
  const q = props.router.query as {id: string}
  const [selectedEditRow, setSelectedEditRow] = React.useState<ItemCheckupType | null>(null)
  const error = props.db.ePlantation.itemCheckup.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const [currPage, setCurrPage] = React.useState(0)
  const [selectedRow, selectRow] = React.useState<any>()
  const [open, setOpenDialog] = React.useState(false)
  const [openDialogDetail, setOpenDialogDetail] = React.useState(false)
  const {data, loading} = props.db.ePlantation.itemCheckup?.itemCheckupPaging
  const dataDetail = props.db.ePlantation?.item?.itemDetail?.data
  const title = `${dataDetail?.name} - ${dataDetail?.serialNumber} - ${dataDetail?.organization?.name}`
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
    const params: any = {
      itemId: q?.id,
      subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
      subActivityName: context?.state?.params?.subActivityName,
      limit: context?.state?.params?.limit || 10,
      sort: context?.state?.params?.sort || `itemCheckups_createdAt:desc`,
      page: context?.state?.params?.page || currPage,
      year: context?.state?.params?.year || '',
      month: context?.state?.params?.month || ''
    }
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key];
      }
    });
    try {
      await props.dispatch.ePlantation.item.checkUp.getItemCheckupPaging(params).unwrap()
    } catch (e) {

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
    data?.docs && data?.docs.length > 0 ?
      < React.Fragment >
        <div style={{display: 'grid'}}>
          {/* @ts-ignore */}
          <TableContainer component={Paper}>
            <Table size="small" aria-label="simple table" style={{position: "relative"}}>
              <TableHead>
                <TableRow sx={{background: '#E5E5E5'}}>
                  <TableCell className={classes.th} rowSpan={2}>Nama Penanggung Jawab</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Tanggal</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Waktu</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Kode Kegiatan</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Nama Kegiatan</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Divisi</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                  {access?.master?.toolAndEquipmentManage &&
                    <TableCell className={classes.th} rowSpan={1}>Aksi</TableCell>
                  }
                </TableRow>
              </TableHead>
              <TableBody>
                {
                  data?.docs?.map((row: ItemCheckupType, index) => {
                    return (
                      <TableRow
                        key={row?.id + `${index}`}
                        sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                      >
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.user?.name || '-'}
                        </TableCell>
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
                          {row?.block?.division?.name || '-'}
                        </TableCell>
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.block?.code || '-'}
                        </TableCell>
                        {access?.master?.toolAndEquipmentManage &&
                          <TableCell className={classes.td}>
                            <div className="flex">
                              <div style={{flex: 1}}>
                                <DeleteCheckupButton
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
                                    const r = await props?.dispatch?.ePlantation?.item?.checkUp?.getItemCheckupDetail({id: row?.id})?.unwrap()
                                    selectRow(r?.data?.response)
                                    setOpenDialog(true)
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                              </div>
                              <div style={{flex: 1}}>
                                <IconButton onClick={async () => {
                                  const r = await props?.dispatch?.ePlantation?.item?.checkUp?.getItemCheckupDetail({id: row?.id})?.unwrap()
                                  selectRow(r?.data?.response)
                                  setOpenDialogDetail(true)
                                }}>
                                  <VisibilityOutlinedIcon />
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
          <CreateOrEditItemCheckupVehicleDialog
            {...props}
            openCloseState={[open, setOpenDialog]}
            bbmBase={dataDetail?.bbmBase}
            isEdit={true}
            isDetail={true}
            initEditValue={selectedRow!}
            callback={getDataTable}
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
            title={'Aktivitas Harian berhasil dihapus!'}
            onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                getDataTable()
                openCloseDeleteSuccess[1](false)
              }
            }}
          />
          < CheckUpDetail
            selectedValue={selectedRow!}
            open={openDialogDetail}
            onClose={handleClickOpen}
            title={title}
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
            <EmptyStateModule orgName="Aktivitas Harian" moduleName="Aktivitas Harian" {...props} />
        }
      </>
  )
}


function CheckUpDetail(props: any) {
  const classes = useStyles()
  const {onClose, selectedValue, open} = props;
  const handleClose = () => {
    onClose("");
  };
  const title = props?.title
  return (
    <Dialog onClose={handleClose} open={open} fullWidth={true} maxWidth={'sm'}>
      <DialogTitle>
        <div className={"flex"}>
          <div style={{flex: 1}}>
            Detail Aktivitas Harian
          </div>
          <div onClick={handleClose}><CloseIcon /></div>
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <Typography className={classes.subContent}>{selectedValue?.name}</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <b>{title}</b>
          </Grid>
          <Grid item xs={6} className={'mt-2'}>
            <table cellPadding="0" cellSpacing="0">
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Nama Penangung Jawab</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.user.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Tanggal</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{getDateTimeWithMonths(props?.selectedValue?.date)}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Waktu</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.time || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Kode Kegiatan</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.subActivity?.accountNumber || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Nama Kegiatan</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.subActivity?.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Divisi</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.block?.division?.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Blok</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.block?.code || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Supir</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.driver || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Km Awal</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.kmStart || 0}</Typography></td>
              </tr>
            </table>
          </Grid>
          <Grid item xs={6} className={'mt-2'}>
            <table cellPadding="0" cellSpacing="0">
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Km Akhir</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.kmEnd || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Kalkulasi (Km)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.kmCalculation || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Basis (BBM)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.bbmBase || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>BBM Diambil (Liter)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.bbmTaken || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Pemakaian BBM (Liter)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.bbmUsed || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Hasil Kerja (Satuan)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.uom?.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Hasil Kerja (Volume)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.workResult || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Oli (SAE)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.oilSae || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Oli (Liter)</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.oilLiter || 0}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Deskripsi</Typography></td>
                <td style={{verticalAlign: "baseline"}}>:</td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>{props?.selectedValue?.description || '-'}</Typography></td>
              </tr>
            </table>

          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}


const CheckUp: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<ItemCheckupType, Partial<ItemCheckupPagingParams>>>({refreshKey: 0})

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    <>
      <Container maxWidth={false}>
        <ItemCheckupTableContext.Provider value={{state, updateContext}}>
          <CheckUpToolbar {...props} />
          <TableCheckup {...props} />
        </ItemCheckupTableContext.Provider>
      </Container>
    </>
  )
}

export default CheckUp