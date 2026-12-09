import React, {ChangeEvent, MouseEvent, useContext, useEffect} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {HTTPErrorType} from '@app/model/ResponseType'
import {TPHPagingParams, TPHType} from '@app/model/TPH'
import ConfirmationDialog from '@components/confirmation-dialog'
import Link from '@components/link'
import PopoverIconButton from '@components/popover-icon-button'
import EmptyStateModule from '@app/presentation/components/empty-state'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import {getTPHPaging} from '@domain/redux/e-plantation/tph/actions'
import {
  createQueryTable,
  TableState,
  useRefreshTable,
} from '@domain/utils/hooks/material-table'
import {EmptyState} from '@app/presentation/components/icons'
import CheckIcon from '@mui/icons-material/Check'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import {LoadingButton} from '@mui/lab'
import Grid from '@mui/material/Grid'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close';
import TPHTableContext, {
} from '@presentation/screens/app/master/tph/context'
import CreateOrEditPKSTonaseDialog from './_components/CreateOrEditPKSTonase'
import {BlockType} from '@app/model/Block'
import {DivisionType} from '@app/model/Division'
import {Theme} from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import GardenPKSTableContext, {GardenPKSTableContextType} from './context'
import {fixedTwoNum, formatDate} from '@app/presentation/utils/data'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import {GardenPKSPagingParams, GardenPKSType} from '@app/model/GardenPKS'
import UploadDialog from '@app/presentation/screens/app/harvest/pks-tonnage/_components/upload-dialog'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import SelectBox from '@app/presentation/components/select-box'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import * as _ from 'lodash'
import CircularProgress from '@mui/material/CircularProgress'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  tableContainer: {
    position: 'relative',
    '& .MuiTableContainer-root': {
      scrollBehavior: 'auto',
    }
  },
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
const UploadGardenPKSButton: React.FC<ComponentProps> = props => {
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button
        disabled={(!context?.state?.params?.organizationId || !context?.state?.params?.date)}
        onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Unggah File .xls
      </Button>
      <UploadDialog
        {...props}
        openCloseState={openCloseState}
      // callback={refreshTable}
      />
    </>
  )
}
const CreateGardenPKSButton: React.FC<TPHScreenProps> = (props) => {
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(TPHTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button
        disabled={(!context?.state?.params?.organizationId || !context?.state?.params?.date)}
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-10'}
      >
        Tambah Tonase PKS
      </Button>
      <CreateOrEditPKSTonaseDialog
        {...props}
        openCloseState={openCloseState}
        callback={refreshTable}
        isDetail={Boolean(props.block)}
      />
    </>
  )
}

const SortingButton: React.FC<ComponentProps> = (props) => {
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon
      className={'ml-5 text-right justify-end'}
      sx={{color: 'inherit'}}
    >
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: GardenPKSPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort,
            },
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
                onClick={() => handleClickItem('poNumberPks:asc')}
                sx={{
                  backgroundColor:
                    selected === 'poNumberPks:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'poNumberPks:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>No. PO/DO (Nota) PKS A-Z</Typography>
                {selected === 'poNumberPks:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('poNumberPks:desc')}
                sx={{
                  backgroundColor:
                    selected === 'poNumberPks:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'poNumberPks:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>No. PO/DO (Nota) PKS Z-A</Typography>
                {selected === 'poNumberPks:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor:
                    selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>
                  Terakhir Dibuat
                </Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor:
                    selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>
                  Terakhir Diubah
                </Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const SearchGardenPKS: React.FC<ComponentProps> = (props) => {
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const refreshTable = useRefreshTable(TPHTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'No. Nota (PO/DO)', value: null},
    {label: 'Supir', value: null},
    {label: 'Kendaraan', value: null},
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        poNumber: (activeLabel === 'No. Nota (PO/DO)') || (activeLabel === '') ? event.target.value : '',
        driver: (activeLabel === 'Supir') ? event.target.value : '',
        item: (activeLabel === 'Kendaraan') ? event.target.value : '',
      },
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
        poNumber: advancedSearches.find((advanced) => advanced.label === 'No. Nota (PO/DO)')?.value || '',
        driver: advancedSearches.find((advanced) => advanced.label === 'Supir')?.value || '',
        item: advancedSearches.find((advanced) => advanced.label === 'Kendaraan')?.value || '',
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
          if (advanced.label === 'No. Nota (PO/DO)') {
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
const ExportGardenPKSsXlsButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const {data, loading, error} = props.db.ePlantation?.gardenPKS?.exportXlsStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [exportType, setExportType] = React.useState<'daily' | 'monthly'>('daily')
  
  const handleClick = async () => {
    try {
      if (exportType === 'daily') {
        await props.dispatch.ePlantation.gardenPKS.exportGardenPKSXls({
          organizationId: context?.state?.params?.organizationId, 
          date: context?.state?.params?.date
        }).unwrap()
      } else {
        // Extract year and month from date
        const date = new Date(context?.state?.params?.date!)
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        await props.dispatch.ePlantation.gardenPKS.exportGardenPKSXls({
          organizationId: context?.state?.params?.organizationId, 
          year: year,
          month: month
        }).unwrap()
      }
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.gardenPKS.clearStateExportGardenPKSXls()
    }
  }, [])
  
  return (
    <>
      <LoadingButton
        variant="contained"
        disabled={(!context?.state?.params?.organizationId || !context?.state?.params?.date)}
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}>Export .xls</LoadingButton>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Pilih Jenis Export</DialogTitle>
        <DialogContent>
          <Box sx={{display: 'flex', flexDirection: 'column', gap: 2, mt: 1}}>
            <Button
              variant={exportType === 'daily' ? 'contained' : 'outlined'}
              onClick={() => setExportType('daily')}
              fullWidth
            >
              Export Harian
            </Button>
            <Button
              variant={exportType === 'monthly' ? 'contained' : 'outlined'}
              onClick={() => setExportType('monthly')}
              fullWidth
            >
              Export Bulanan
            </Button>
          </Box>
          <Box sx={{display: 'flex', gap: 1, mt: 3}}>
            <Button onClick={() => setOpen(false)} fullWidth>
              Batal
            </Button>
            <Button variant="contained" onClick={handleClick} fullWidth>
              Export
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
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
const SearchOrganization: React.FC<ComponentProps> = props => {
  const [selectedOrganization, selectOrganization] = React.useState("")
  const [dateGardenPKS, selectDateGardenPKS] = React.useState<any>(null)
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const q = props.router?.query as {id: string}
  const organizationOptions = useOrganizationOptions({})
  const [loading, setLoading] = React.useState(false)

  return (
    <Grid container spacing={1}>
      <Grid item xs={12} md={4}>
        <SelectBox
          id={'organization'}
          name={'organization'}
          sx={{height: '34px'}}
          onChange={(event) => {
            const val = event.target.value as string
            selectOrganization(val)
          }}
          value={selectedOrganization}
          label={'Organisasi'}
          options={organizationOptions}
          placeholder={'Pilih Organisasi'}
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <MobileDatePicker
            label="Tanggal Timbang Kebun"
            value={dateGardenPKS}
            inputFormat="dd/MM/yyyy"
            onChange={(newValue) => {
              selectDateGardenPKS(newValue)
            }}
            InputProps={{
              sx: {
                height: '34px'
              }
            }}
            renderInput={(params) =>
              <TextField
                name="dateBKM" {...params}
                placeholder={'Pilih Tanggal'}
                // required
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <InputAdornment position={'end'}>
                      <TodayIcon />
                    </InputAdornment>
                  )
                }}
                InputLabelProps={{shrink: true}}
              />}
          />
        </LocalizationProvider>
      </Grid>
      <Grid item xs={12} md={4}>
        <Button
          variant={'contained'}
          disabled={(!selectedOrganization || !dateGardenPKS)}
          type={'button'}
          className="mt-5"
          // loading={loading}
          onClick={(e: any) => {
            const date = dateGardenPKS ? `${dateGardenPKS.getFullYear()}-${(dateGardenPKS?.getMonth() + 1) < 10 ? `${dateGardenPKS?.getMonth() + 1}` : `${dateGardenPKS?.getMonth() + 1}`}-${dateGardenPKS?.getDate()}` : ""
            // setLoading(true)
            // if (loading === true) {
            context.updateContext({
              ...context.state,
              params: {
                ...context.state?.params,
                organizationId: selectedOrganization,
                date: date
              }
            })
            // }
            // setLoading(false)
          }}>
          Pilih Tonase PKS
        </Button>
      </Grid>
    </Grid>
  )
}
const GardenPKSToolbar: React.FC<TPHScreenProps> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      pksTonnageManage: useAccessValue(roleModules, Access.PKS_TONNAGE_MANAGE),
    },
  }
  return (
    <Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <div style={{flex: 8}}>
          <Typography variant={'h1'}>Tonase PKS</Typography>
        </div>
        {/* <SearchDivision {...props} /> */}
      </Box>
      <Box >
        <SearchOrganization {...props} />
        <Box mr={1} />
      </Box>
      <Box
        className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
      >
        {/* <Typography variant={props.title ? 'h3' : 'h1'} className={'whitespace-nowrap'}>{props.title || 'TPH'}</Typography>
        <Box mr={30} /> */}
        <SearchGardenPKS {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
        <Box mr={1} />
        <ExportGardenPKSsXlsButton {...props} />
        {access?.harvest?.pksTonnageManage &&
          <>
            <Box mr={1} />
            <CreateGardenPKSButton {...props} />
          </>
        }
        {/* <Box mr={1} />
        <UploadGardenPKSButton {...props} /> */}
      </Box>
    </Box>
  )
}

const DeleteGardenPKSButton: React.FC<
  ComponentProps & {
    data: GardenPKSType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.gardenPKS.clearStateDeleteGardenPKS()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.gardenPKS.deleteGardenPKS({id: data.id!}).unwrap()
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
        title={`Anda yakin ingin menghapus Tonase PKS?`}
        message={
          'Menghapus Tonase PKS akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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
const EmptyDataComp: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const q = props.router?.query as {id: string, dateGardenPKS: string}
  return (
    <div>
      <div className={s.emptyWrapper}>
        <div className="mb-4">
          <EmptyState style={{fontSize: 250}} />
        </div>
        <div style={{fontSize: "24px"}}><Typography variant="h2">Tidak ada data yang di tampilkan!</Typography></div>
        {/* <div style={{ marginTop: "5px", textAlign: "center" }}><Typography variant="body1">Anda tidak memiliki data {`${orgName.name || ""} - ${dateText[1] || ""}`} pada halaman ini.<br />Pilih Divisi atau buat data baru.</Typography></div> */}
      </div>
    </div>
  )
}
function GardenPKSDetail(props: any) {
  const classes = useStyles()
  const {onClose, selectedValue, open} = props;
  const handleClose = () => {
    onClose("");
  };

  return (
    <Dialog onClose={handleClose} open={open} fullWidth={true} maxWidth={'sm'}>
      <DialogTitle>
        <div className={"flex"}>
          <div style={{flex: 1}}>
            Detail Tonase PKS
          </div>
          <div onClick={handleClose}><CloseIcon /></div>
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <Typography className={classes.subContent}>{selectedValue?.numberAkp}</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <table>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>No. Nota (PO/DO) PKS</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.poNumber || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Tanggal Timbang PKS</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.date || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Supir</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.driver || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Kendaraan</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.item?.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Status</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.status || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Berat Gross</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.grossWeight || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Berat Tare</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.tareWeight || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Netto</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.netto || '-'}</Typography></td>
              </tr>
            </table>
          </Grid>
          {props?.selectedValue?.GardenPKSBlocks &&
            <Grid item xs={12}>
              <TableContainer component={Paper} className="mt-4">
                <Table size="small" aria-label="simple table">
                  <TableHead >
                    <TableRow sx={{background: "#E5E5E5", }}>
                      <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                      <TableCell className={classes.th} rowSpan={2}>Jumlah Janjang</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody >
                    {
                      props?.selectedValue?.GardenPKSBlocks?.map((row: any, i: any) => (
                        <TableRow
                          key={row?.poNumber! + `${i}`}
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                        >
                          <TableCell className={classes.td} component="th" scope="row">
                            {row?.block?.code}
                          </TableCell>
                          <TableCell className={classes.td} >{row?.totalJanjang}</TableCell>
                        </TableRow>
                      ))
                    }
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          }
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
const GardenPKSTable: React.FC<ComponentProps> = ({router, ...props}) => {
  const statusNetwork = networkStatus()

  const s = useStyles()
  const q = router?.query as {id: string, dateGardenPKS: string}
  const [selectedRow, selectRow] = React.useState<any>()
  const [open, setOpenDialog] = React.useState(false)
  const [openDialogDetail, setOpenDialogDetail] = React.useState(false)
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const tableContainerRef = React.useRef<HTMLDivElement>(null)
  const handleClickOpen = () => {
    setOpenDialogDetail(!openDialogDetail);
  };
  const error = props.db.ePlantation.gardenPKS.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [curPage, setCurPage] = React.useState(0)
  const [selectedEditRow, setSelectedEditRow] = React.useState<GardenPKSType | null>(null)
  const [errorRes, setErrorRes] = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      pksTonnageManage: useAccessValue(roleModules, Access.PKS_TONNAGE_MANAGE),
    },
  }
  async function getDataTable() {
    try {
      const r = await props.dispatch.ePlantation.gardenPKS.getGardenPKSPaging({
        organizationId: context?.state?.params?.organizationId,
        date: context?.state?.params?.date,
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `createdAt:desc`,
        poNumber: context?.state?.params?.poNumber,
        driver: context?.state?.params?.driver,
        item: context?.state?.params?.item,
      }).unwrap()
    } catch (e) {
      setErrorRes(false)
    }
  }
  const {data, loading} = props.db?.ePlantation?.gardenPKS?.GardenpkssPaging
  
  // Preserve scroll position
  const scrollPositionRef = React.useRef(0)
  
  const handleScroll = React.useCallback(() => {
    if (tableContainerRef.current) {
      scrollPositionRef.current = tableContainerRef.current.scrollLeft
    }
  }, [])
  
  React.useEffect(() => {
    if (tableContainerRef.current && scrollPositionRef.current > 0) {
      tableContainerRef.current.scrollLeft = scrollPositionRef.current
    }
  }, [data])
  
  // Memoize params to reduce re-renders
  const memoizedParams = React.useMemo(() => ({
    organizationId: context?.state?.params?.organizationId,
    date: context?.state?.params?.date,
    sort: context?.state?.params?.sort,
    limit: context?.state?.params?.limit,
    page: context?.state?.params?.page,
    poNumber: context?.state?.params?.poNumber,
    driver: context?.state?.params?.driver,
    item: context?.state?.params?.item,
  }), [
    context?.state?.params?.organizationId,
    context?.state?.params?.date,
    context?.state?.params?.sort,
    context?.state?.params?.limit,
    context?.state?.params?.page,
    context?.state?.params?.poNumber,
    context?.state?.params?.driver,
    context?.state?.params?.item,
  ])
  
  useEffect(() => {
    const delayBounceFn = setTimeout(() => {
      if (memoizedParams.organizationId || memoizedParams.date) {
        getDataTable()
      }
    }, 1000)
    return () => clearTimeout(delayBounceFn)
  }, [memoizedParams])
  return (
    (context.state?.params?.organizationId && context.state.params.date) ?
      data?.docs && data?.docs?.length > 0 ?
        <>
          <div className={s.tableContainer} style={{display: 'grid'}}>
            <TableContainer
              ref={tableContainerRef}
              onScroll={handleScroll}
              component={Paper}
              elevation={0}
              sx={{width: '100%', overflowX: 'auto', marginTop: 4}}>
              <Table size="small" aria-label="simple table" style={{position: "relative"}}>
                <TableHead >
                  <TableRow sx={{background: "#E5E5E5", }}>
                    <TableCell className={s.th} rowSpan={2}>Tanggal Timbang PKS</TableCell>
                    <TableCell className={s.th} rowSpan={2}>No. PO/DO (Nota) PKS</TableCell>
                    <TableCell className={s.th} rowSpan={2} sx={{paddingLeft: 4, paddingRight: 4}}>Supir</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Kendaraan</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Gross (Kg)</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Tare (Kg)</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Netto 1 (Kg)</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Refraksi (Kg)</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Refraksi (%)</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Netto 2 (Kg)</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Janjang</TableCell>
                    <TableCell className={s.th} rowSpan={2}>BJR</TableCell>
                    <TableCell className={s.th} colSpan={3}>Kualitas</TableCell>
                    <TableCell className={s.th} colSpan={8}>TBS Retur</TableCell>
                    <TableCell className={s.th} colSpan={3}>Lain-lain</TableCell>
                    {access?.harvest?.pksTonnageManage &&
                      <TableCell className={s.th} rowSpan={2}>Aksi</TableCell>
                    }
                  </TableRow>
                  <TableRow sx={{background: "#E5E5E5", }}>
                    <TableCell className={s.th}>Tenera (jjg)</TableCell>
                    <TableCell className={s.th}>Dura (jjg)</TableCell>
                    <TableCell className={s.th}>Total (jjg)</TableCell>
                    <TableCell className={s.th}>Mengkal (jjg)</TableCell>
                    <TableCell className={s.th}>Mentah (jjg)</TableCell>
                    <TableCell className={s.th}>Abnormal (jjg)</TableCell>
                    <TableCell className={s.th}>Peram (jjg)</TableCell>
                    <TableCell className={s.th}>Jangkos (jjg)</TableCell>
                    <TableCell className={s.th}>Brondolan Busuk (Kg)</TableCell>
                    <TableCell className={s.th}>Sampah (Kg)</TableCell>
                    <TableCell className={s.th}>Lewat Matang (jjg)</TableCell>
                    <TableCell className={s.th}>Tangkai Panjang</TableCell>
                    <TableCell className={s.th}>Lain-lain</TableCell>
                    <TableCell className={s.th}>Buah Dipulangkan</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody >
                  {
                    data?.docs?.map((row: GardenPKSType, i: any) => {
                      return (
                        <TableRow
                          key={`${i}`}
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                        >
                          <TableCell className={s.td} >{row?.transactionDate ? formatDate(row.transactionDate) : '-'}</TableCell>
                          <TableCell className={s.td} >{row?.spb?.po?.poNumber || '-'}</TableCell>
                          <TableCell className={s.td} >{row?.spb?.driver || '-'}</TableCell>
                          <TableCell className={s.td} >{`${row?.item?.name} - ${row?.item?.serialNumber}` || '-'}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.grossWeight || 0)}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.tareWeight || 0)}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum((row?.grossWeight! - row?.tareWeight!) || 0)}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.refraksiKg || 0)}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.refraksi || 0)}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum((row?.grossWeight! - row?.tareWeight! || 0) - parseFloat((((row?.grossWeight! - row?.tareWeight!) * row?.refraksi!) / 100).toString()))}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.janjang || 0)}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.bjr || 0)}</TableCell>
                          <TableCell className={s.td} >{row?.tenera || 0}</TableCell>
                          <TableCell className={s.td} >{row?.dura! || 0}</TableCell>
                          <TableCell className={s.td} >{row?.total! || 0}</TableCell>
                          <TableCell className={s.td} >{row?.halfRipe || 0}</TableCell>
                          <TableCell className={s.td} >{row?.raw || 0}</TableCell>
                          <TableCell className={s.td} >{row?.abnormal || 0}</TableCell>
                          <TableCell className={s.td} >{row?.peram || 0}</TableCell>
                          <TableCell className={s.td} >{row?.jangkos || 0}</TableCell>
                          <TableCell className={s.td} >{row?.rottenLooseFruit || 0}</TableCell>
                          <TableCell className={s.td} >{row?.rubbish || 0}</TableCell>
                          <TableCell className={s.td} >{row?.lateRipe || 0}</TableCell>
                          <TableCell className={s.td} >{row?.longStalk || '-'}</TableCell>
                          <TableCell className={s.td} >{row?.etc || '-'}</TableCell>
                          <TableCell className={s.td} >{fixedTwoNum(row?.fruitReturned || 0)}</TableCell>
                          {access?.harvest?.pksTonnageManage &&
                            <TableCell className={s.td} >
                              <div className="flex">
                                <div style={{flex: 1}}>
                                  <DeleteGardenPKSButton
                                    {...props}
                                    router={router}
                                    data={row}
                                    openCloseError={openCloseDeleteError}
                                    openCloseSuccess={openCloseDeleteSuccess}
                                  />
                                </div>
                                <div style={{flex: 1}}>
                                  <IconButton
                                    onClick={async () => {
                                      const r = await props?.dispatch?.ePlantation?.gardenPKS?.getGardenPKSDetail({id: row?.id!}).unwrap()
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
                      <TableRow style={{position: "absolute", top: "50%", left: "30%"}}>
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
              {...props}
              component="div"
              rowsPerPageOptions={[
                {value: 10, label: "10"},
                {value: 20, label: "20"},
                {value: 30, label: "30"},
              ]}
              rowsPerPage={context?.state?.params?.limit || 10}
              count={data?.totalDocs}
              page={curPage}
              onPageChange={(e, page) => {
                context.updateContext({
                  ...context.state,
                  params: {
                    ...context.state?.params,
                    page: page + 1,
                  }
                })
                setCurPage(page)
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
                setCurPage(0)
              }}
            />
            {access?.harvest?.pksTonnageManage &&
              <CreateOrEditPKSTonaseDialog
                {...props}
                router={router}
                openCloseState={[open, setOpenDialog]}
                isEdit={true}
                isDetail={true}
                initEditValue={selectedRow!}
                callback={() => {
                  getDataTable()
                  setOpenDialog(false)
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
                message={error?.errorDetail?.message || '-'}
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
                message={error?.errorDetail?.message || '-'}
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
              title={'Tonase PKS berhasil dihapus!'}
              onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  getDataTable()
                  openCloseDeleteSuccess[1](false)
                }
              }}
            />
            {/* < GardenPKSDetail
              selectedValue={selectedRow}
              open={openDialogDetail}
              onClose={handleClickOpen}
            /> */}
          </div>
        </>
        :
        <>
          {
            loading ?
              <Box style={{alignItems: "center", display: "flex", justifyContent: "center"}}>
                <CircularIndeterminate />
              </Box>
              :
              < EmptyStateModule orgName='Tonase PKS' moduleName='Tonase PKS' {...props} router={router} />
          }
        </>
      :
      <>
        {
          loading ?
            <Box style={{alignItems: "center", display: "flex", justifyContent: "center"}}>
              <CircularIndeterminate />
            </Box>
            :
            < EmptyStateModule orgName='Tonase PKS' moduleName='Tonase PKS' {...props} router={router} />
        }
      </>

  )
}

interface TPHScreenProps extends ComponentProps {
  GardenPKS?: GardenPKSType['id']
  division?: DivisionType['id']
  block?: BlockType['id']
  title?: string
}
const TPHScreen: React.FC<TPHScreenProps> = (props) => {
  const [state, updateContext] = React.useState<
    TableState<GardenPKSType, Partial<GardenPKSPagingParams>>
  >({refreshKey: 0})

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      pksTonnageRead: useAccessValue(roleModules, Access.PKS_TONNAGE_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.pksTonnageRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.pksTonnageRead])
  /**
   * Perform clean up after using context
   */

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    access?.harvest?.pksTonnageRead ?
      <GardenPKSTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <GardenPKSToolbar {...props} />
          <GardenPKSTable {...props} />
        </Container>
      </GardenPKSTableContext.Provider>
      :
      <></>
  )
}

export default TPHScreen