import React, { ChangeEvent, MouseEvent, useContext, useEffect } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType } from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import PopoverIconButton from '@components/popover-icon-button'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import EmptyStateModule from '@app/presentation/components/empty-state'
import {
  TableState,
} from '@domain/utils/hooks/material-table'
import { EmptyState } from '@app/presentation/components/icons'
import CheckIcon from '@mui/icons-material/Check'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { LoadingButton } from '@mui/lab'
import Grid from '@mui/material/Grid'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import CloseIcon from '@mui/icons-material/Close';
import CreateOrEditGardenTonnageDialog from '@presentation/screens/app/harvest/garden-tonnage/_components/CreateOrEditGardenTonnageDialog'
import { BlockType } from '@app/model/Block'
import { DivisionType } from '@app/model/Division'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import GardenTonnageTableContext, { GardenTonnageTableContextType } from '@presentation/screens/app/harvest/garden-tonnage/context'
import { getDateTimeArrayIndo, getDateTimeWithMonths } from '@app/presentation/utils/data'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import { GardenTonnagePagingParams, GardenTonnageType } from '@app/model/GardenTonnage'
import UploadDialog from '@presentation/screens/app/harvest/garden-tonnage/_components/upload-dialog'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import SelectBox from '@app/presentation/components/select-box'
import * as Yup from 'yup'
import parseInt from 'lodash/parseInt'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import CircularProgress from '@mui/material/CircularProgress'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined'
import Tooltip from '@mui/material/Tooltip'
import { System } from '@domain/services/System'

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
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
}))
const UploadGardenTonnageButton: React.FC<ComponentProps> = props => {
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState

  async function getDataTable() {
    try {
      await props.dispatch.ePlantation.gardenTonnage.getGardenTonnagePaging({
        organizationId: context?.state?.params?.organizationId,
        date: context?.state?.params?.date,
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort,
        poNumber: context?.state?.params?.poNumber,
        driver: context?.state?.params?.driver,
        item: context?.state?.params?.item
      }).unwrap()
    } catch (e) {
      // setErrorDataTable(false)
    }
  }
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
        callback={getDataTable}
      />
    </>
  )
}
const CreateGardenTonnageButton: React.FC<GardenTonnageScreenProps> = (props) => {
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button
        disabled={(!context?.state?.params?.organizationId || !context?.state?.params?.date)}
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-10'}
      >
        Tambah Tonase Kebun
      </Button>
      <CreateOrEditGardenTonnageDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={false}
        isDetail={Boolean(props.block)}
      />
    </>
  )
}

const SortingButton: React.FC<ComponentProps> = (props) => {
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon
      className={'ml-5 text-right justify-end'}
      sx={{ color: 'inherit' }}
    >
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: GardenTonnagePagingParams['sort']) => {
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
                onClick={() => handleClickItem('poNumber:asc')}
                sx={{
                  backgroundColor:
                    selected === 'poNumber:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'poNumber:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>No. Nota (PO/DO) A-Z</Typography>
                {selected === 'poNumber:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('poNumber:desc')}
                sx={{
                  backgroundColor:
                    selected === 'poNumber:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'poNumber:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>No. Nota (PO/DO) Z-A</Typography>
                {selected === 'poNumber:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor:
                    selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>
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
                <Typography sx={{ color: 'inherit' }}>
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

const SearchGardenTonnage: React.FC<ComponentProps> = (props) => {
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'No. Nota (PO/DO)', value: null },
    { label: 'Nama Supir', value: null },
    { label: 'Nama Kendaraan', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        poNumber: (activeLabel === 'No. Nota (PO/DO)') || (activeLabel === '') ? event.target.value : '',
        driver: (activeLabel === 'Nama Supir') ? event.target.value : '',
        item: (activeLabel === 'Nama Kendaraan') ? event.target.value : '',
      },
    })
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    // refreshTable()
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
        poNumber: advancedSearches.find((advanced) => advanced.label === 'No. Nota (PO/DO)')?.value!,
        driver: advancedSearches.find((advanced) => advanced.label === 'Nama Supir')?.value!,
        item: advancedSearches.find((advanced) => advanced.label === 'Nama Kendaraan')?.value!,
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
    }} />
}
const ExportGardenTonnagesXlsButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const { data, loading, error } = props.db.ePlantation.gardenTonnage.exportXlsStatus
  const dataPaging = props.db?.ePlantation?.gardenTonnage?.gardentonnagesPaging?.data
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [exportType, setExportType] = React.useState<'daily' | 'monthly'>('daily')
  
  const handleClick = async () => {
    try {
      if (exportType === 'daily') {
        await props.dispatch.ePlantation.gardenTonnage.exportGardenTonnageXls({
          organizationId: context?.state?.params?.organizationId, 
          date: context?.state?.params?.date
        }).unwrap()
      } else {
        // Extract year and month from date
        const date = new Date(context?.state?.params?.date!)
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        await props.dispatch.ePlantation.gardenTonnage.exportGardenTonnageXls({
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
      props.dispatch.ePlantation.gardenTonnage.clearStateExportGardenTonnageXls()
    }
  }, [])
  
  return (
    <>
      <LoadingButton
        variant="contained"
        disabled={(!context?.state?.params?.organizationId || !context?.state?.params?.date || dataPaging?.docs?.length === 0)}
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
  const [dateGardenTonnage, selectDateGardenTonnage] = React.useState<any>(null)
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const q = props.router?.query as { id: string }
  const organizationOptions = useOrganizationOptions({})

  return (
    <Grid container spacing={1}>
      <Grid item xs={12} md={4}>
        <SelectBox
          id={'organization'}
          name={'organization'}
          sx={{ height: '34px' }}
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
            label="Tanggal"
            value={dateGardenTonnage}
            inputFormat="dd/MM/yyyy"
            onChange={(newValue) => {
              selectDateGardenTonnage(newValue)
            }}
            InputProps={{
              sx: {
                height: '34px'
              }
            }}
            renderInput={(params) => <TextField
              name="dateBKM" {...params}
              placeholder={'Pilih Tanggal'}
              // required
              InputProps={{
                ...params.InputProps,
                autoComplete: 'off',
                endAdornment: (
                  <InputAdornment position={'end'}>
                    <TodayIcon />
                  </InputAdornment>
                ),
              }}
              InputLabelProps={{ shrink: true }}
            />}
          />
        </LocalizationProvider>
      </Grid>
      <Grid item xs={12} md={4}>
        <Button disabled={(!selectedOrganization || !dateGardenTonnage)} type={'button'} className="mt-5" onClick={(e: any) => {
          // const date = dateGardenTonnage ? `${dateGardenTonnage.getFullYear()}-${(dateGardenTonnage?.getMonth() + 1) < 10 ? `${dateGardenTonnage?.getMonth() + 1}` : `${dateGardenTonnage?.getMonth() + 1}`}-${dateGardenTonnage?.getDate()}` : ""
          const date = dateGardenTonnage ? new Date(dateGardenTonnage).toJSON()?.split("T")[0] : ""
          context.updateContext({
            ...context.state,
            params: {
              ...context.state?.params,
              organizationId: selectedOrganization,
              date: date
            }
          })
        }}>
          Pilih Tonase Kebun
        </Button>
      </Grid>
    </Grid>
  )
}
const GardenTonnageToolbar: React.FC<GardenTonnageScreenProps> = (props) => {
  return (
    <Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <div style={{ flex: 8 }}>
          <Typography variant={'h1'}>Tonase Kebun</Typography>
        </div>
      </Box>
      <Box >
        <SearchOrganization {...props} />
        <Box mr={1} />
      </Box>
      <Box
        className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
      >
        <SearchGardenTonnage {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
        <Box mr={1} />
        <ExportGardenTonnagesXlsButton {...props} />
        <Box mr={1} />
        <CreateGardenTonnageButton {...props} />
        <Box mr={1} />
        <UploadGardenTonnageButton {...props} />
      </Box>
    </Box>
  )
}

const DeleteGardenTonnageButton: React.FC<
  ComponentProps & {
    data: GardenTonnageType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.gardenTonnage?.clearStateDeleteGardenTonnage()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.gardenTonnage.deleteGardenTonnage({ id: data?.id! }).unwrap()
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
        title={`Anda yakin ingin menghapus Tonase Kebun?`}
        message={
          'Menghapus Tonase Kebun akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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
  const q = props.router?.query as { id: string, dateGardenTonnage: string }
  // const orgName = props.db.ePlantation.GardenTonnage.GardenTonnageDetail.data || ""
  // const dateText = q?.dateGardenTonnage ? getDateTimeArrayIndo(q?.dateGardenTonnage) : ""
  return (
    <div>
      <div className={s.emptyWrapper}>
        <div className="mb-4">
          <EmptyState style={{ fontSize: 250 }} />
        </div>
        <div style={{ fontSize: "24px" }}><Typography variant="h2">Tidak ada data yang di tampilkan!</Typography></div>
        {/* <div style={{ marginTop: "5px", textAlign: "center" }}><Typography variant="body1">Anda tidak memiliki data {`${orgName.name || ""} - ${dateText[1] || ""}`} pada halaman ini.<br />Pilih Divisi atau buat data baru.</Typography></div> */}
      </div>
    </div>
  )
}
function GardenTonnageDetail(props: any) {
  const classes = useStyles()
  const { onClose, selectedValue, open } = props;
  const handleClose = () => {
    onClose("");
  };

  return (
    <Dialog onClose={handleClose} open={open} fullWidth={true} maxWidth={'sm'}>
      <DialogTitle>
        <div className={"flex"}>
          <div style={{ flex: 1 }}>
            Detail Tonase Kebun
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
                <td className={"pb-3"}><Typography variant={'subtitle2'}>No. Nota (PO/DO)</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.poNumber || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Tanggal</Typography></td>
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
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {props?.selectedValue?.item?.vehicleOwnership || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Berat Gross</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {`${props?.selectedValue?.grossWeight} Kg` || '0 Kg'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Berat Tare</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {`${props?.selectedValue?.tareWeight} Kg` || '0 Kh'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Berat Netto</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {`${props?.selectedValue?.netto} Kg` || '0 Kg'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Janjang</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {`${props?.selectedValue?.janjang}` || '0'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>BJR</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {`${props?.selectedValue?.bjr}` || '0'}</Typography></td>
              </tr>
            </table>
          </Grid>
          <Grid item xs={12}>
            <b>Jumlah Janjang per Blok</b>
          </Grid>
          {props?.selectedValue?.gardenTonnageBlocks &&
            <Grid item xs={12}>
              <TableContainer component={Paper}>
                <Table size="small" aria-label="simple table">
                  <TableHead >
                    <TableRow sx={{ background: "#E5E5E5", }}>
                      <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                      <TableCell className={classes.th} rowSpan={2}>Jumlah Janjang</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody >
                    {
                      props?.selectedValue?.gardenTonnageBlocks?.map((row: any, i: any) => (
                        <TableRow
                          key={row?.poNumber! + `${i}`}
                          sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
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

const GardenTonnageTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const s = useStyles()
  const q = props.router?.query as { id: string, dateGardenTonnage: string }
  const [selectedRow, selectRow] = React.useState<any>()
  const [open, setOpenDialog] = React.useState(false)
  const [openDialogDetail, setOpenDialogDetail] = React.useState(false)
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const handleClickOpen = () => {
    setOpenDialogDetail(!openDialogDetail);
  };
  const error = props.db.ePlantation.gardenTonnage.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const [curPage, setCurPage] = React.useState(0)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [errorDataTable, setErrorDataTable] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<GardenTonnageType | null>(null)
  const isSuperAdmin = Boolean(props?.db?.user?.currentUser?.data?.isSuperAdmin)
  const [reopenTargetRow, setReopenTargetRow] = React.useState<GardenTonnageType | null>(null)
  const [openReopenSuccess, setOpenReopenSuccess] = React.useState(false)
  const [openReopenError, setOpenReopenError] = React.useState(false)
  const [reopenErrorMessage, setReopenErrorMessage] = React.useState('')

  const handleReopenConfirm = async () => {
    if (!reopenTargetRow?.id) return
    try {
      await System.instance.ePlantation.gardenTonnage.reopen({ id: reopenTargetRow.id })
      setReopenTargetRow(null)
      setOpenReopenSuccess(true)
      getDataTable()
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } }; message?: string }
      setReopenTargetRow(null)
      setReopenErrorMessage(err?.response?.data?.message || err?.message || 'Gagal membuka kunci Tonase Kebun')
      setOpenReopenError(true)
    }
  }

  async function getDataTable() {
    try {
      await props.dispatch.ePlantation.gardenTonnage.getGardenTonnagePaging({
        organizationId: context?.state?.params?.organizationId,
        date: context?.state?.params?.date,
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort,
        poNumber: context?.state?.params?.poNumber,
        driver: context?.state?.params?.driver,
        item: context?.state?.params?.item
      }).unwrap()
    } catch (e) {
      setErrorDataTable(false)
    }
  }
  const { data, loading } = props.db?.ePlantation?.gardenTonnage?.gardentonnagesPaging
  const dateText = q?.dateGardenTonnage ? getDateTimeArrayIndo(q?.dateGardenTonnage) : ""

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      gardenTonnageManage: useAccessValue(roleModules, Access.GARDEN_TONNAGE_MANAGE),
    },
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (context?.state?.params?.organizationId && context?.state?.params?.date) {
        getDataTable()
      }
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [context?.state?.params?.organizationId, context?.state?.params?.date, context?.state?.params?.page, context?.state?.params?.limit || 10, context?.state?.params?.sort, context?.state?.params?.driver, context?.state?.params?.item, context?.state?.params?.poNumber, context?.state?.params?.date])
  return (
    (context?.state?.params?.organizationId && context?.state?.params?.date) ?
      <>
        {
          data?.docs && data?.docs.length > 0 ?
            <>
              <TableContainer component={Paper} className="my-5">
                <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
                  <TableHead >
                    <TableRow sx={{ background: "#E5E5E5", }}>
                      <TableCell className={s.th} rowSpan={2}>Tanggal</TableCell>
                      <TableCell className={s.th} rowSpan={2}>No. Nota (PO/DO)</TableCell>
                      <TableCell className={s.th} rowSpan={2}>Supir</TableCell>
                      <TableCell className={s.th} rowSpan={2}>Kendaraan</TableCell>
                      <TableCell className={s.th} rowSpan={2}>Berat Gross (Kg)</TableCell>
                      <TableCell className={s.th} rowSpan={2}>Berat Tare (Kg)</TableCell>
                      <TableCell className={s.th} rowSpan={2}>Berat Netto (Kg)</TableCell>
                      <TableCell className={s.th} rowSpan={2}>Janjang</TableCell>
                      <TableCell className={s.th} rowSpan={2}>BJR</TableCell>
                      {access?.harvest?.gardenTonnageManage &&
                        <TableCell className={s.th} rowSpan={2}>Aksi</TableCell>
                      }
                    </TableRow>
                  </TableHead>
                  <TableBody >
                    {
                      data?.docs?.map((row: any, i: any) => { 
                        const isRowCompleted = row?.status !== 'draft' && (row?.status === 'submitted' || Number(row?.grossWeight) > 0)
                        return (
                          <TableRow
                          key={row?.poNumber! + `${i}`}
                          sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                        >
                          <TableCell className={s.td} component="th" scope="row">
                            {getDateTimeWithMonths(row?.date) || '-'}
                            {row?.status === 'draft' && context?.state?.params?.date && String(row?.date).slice(0, 10) < context.state.params.date && (
                              // Draft carried over from an earlier day (truck staying overnight)
                              <Chip
                                size="small"
                                color="warning"
                                variant="outlined"
                                label={`Draft sejak ${String(row.date).slice(8, 10)}/${String(row.date).slice(5, 7)}`}
                                sx={{ ml: 1, mt: 0.5 }}
                              />
                            )}
                          </TableCell>
                          <TableCell className={s.td} >{row?.poNumber || '-'}</TableCell>
                          <TableCell className={s.td} >{row?.driver}</TableCell>
                          <TableCell className={s.td} >{`${row?.item?.name} - ${row?.item?.serialNumber}` || '-'}</TableCell>
                          <TableCell className={s.td} >{row?.grossWeight || '0'}</TableCell>
                          <TableCell className={s.td} >{row?.tareWeight || '0'}</TableCell>
                          <TableCell className={s.td} >{row?.netto || '0'}</TableCell>
                          <TableCell className={s.td} >{row?.janjang || '0'}</TableCell>
                          <TableCell className={s.td} >{row?.bjr || '0'}</TableCell>
                          {access?.harvest?.gardenTonnageManage &&
                            <TableCell className={s.td} >
                              <div className="flex">
                                <div style={{ flex: 1 }}>
                                  <DeleteGardenTonnageButton
                                    {...props}
                                    router={props.router}
                                    data={row}
                                    openCloseError={openCloseDeleteError}
                                    openCloseSuccess={openCloseDeleteSuccess}
                                  />
                                </div>
                                <div style={{ flex: 1 }}>
                                  <IconButton
                                    onClick={async () => {
                                      const r = await props?.dispatch?.ePlantation?.gardenTonnage?.getGardenTonnageDetail({ id: row?.id }).unwrap()
                                      selectRow(r?.data?.response)
                                      setOpenDialog(true)
                                    }}
                                  >
                                    <CreateOutlinedIcon />
                                  </IconButton>
                                </div>
                                <div style={{ flex: 1 }}>
                                  <IconButton onClick={async () => {
                                    const r = await props?.dispatch?.ePlantation?.gardenTonnage?.getGardenTonnageDetail({ id: row?.id }).unwrap()
                                    selectRow(r?.data?.response)
                                    setOpenDialogDetail(true)
                                  }}>
                                    <VisibilityOutlinedIcon />
                                  </IconButton>
                                </div>
                                {isSuperAdmin && isRowCompleted && (
                                  <div style={{ flex: 1 }}>
                                    <Tooltip title="Kembalikan ke Draft (Buka Kunci SPB Local)">
                                      <IconButton onClick={() => setReopenTargetRow(row)}>
                                        <LockOpenOutlinedIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                        )
                      })
                    }
                    {
                      loading === true && (
                        <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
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
                sx={{ marginTop: -3 }}
                {...props}
                component="div"
                rowsPerPageOptions={[
                  { value: 10, label: "10" },
                  { value: 20, label: "20" },
                  { value: 30, label: "30" },
                ]}

                rowsPerPage={context?.state?.params?.limit || 10}
                count={data?.totalDocs || 0}
                page={curPage}
                onPageChange={(e, page) => {
                  context.updateContext({
                    ...context.state,
                    params: {
                      ...context.state?.params,
                      page: (page) + 1,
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
                      limit: parseInt(val) || 0,
                      page: 1
                    }
                  })
                  setCurPage(0)
                }}
              />
              {access?.harvest?.gardenTonnageManage &&
                <CreateOrEditGardenTonnageDialog
                  {...props}
                  router={props.router}
                  openCloseState={[open, setOpenDialog]}
                  isEdit={true}
                  isDetail={true}
                  initEditValue={selectedRow!}
                  callback={() => {
                    getDataTable()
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
                        props?.router?.replace("/404")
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
                        props?.router?.replace("/404")
                      }
                    }
                  }}
                />
              }
              <ConfirmationDialog
                disableOuterClick
                variant={'success'}
                open={openCloseDeleteSuccess[0]}
                title={'Tonase Kebun berhasil dihapus!'}
                onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
                primaryButtonProps={{
                  label: 'Ok',
                  onClick: () => {
                    getDataTable()
                    openCloseDeleteSuccess[1](false)
                  }
                }}
              />
              <ConfirmationDialog
                disableOuterClick
                variant="warning"
                open={Boolean(reopenTargetRow)}
                title="Buka Kunci Tonase Kebun (Kembalikan ke Draft)?"
                message="Status Tonase Kebun akan dikembalikan ke Draft sehingga SPB Local pada kendaraan ini dapat ditambah atau diubah kembali. Setelah selesai mengubah SPB Local, silakan klik Ubah / Lengkapi Tonase Kebun kembali."
                onClickOuterDialog={() => setReopenTargetRow(null)}
                primaryButtonProps={{
                  label: 'Ya, Buka Kunci',
                  onClick: handleReopenConfirm,
                }}
                secondaryButtonProps={{
                  label: 'Batal',
                  onClick: () => setReopenTargetRow(null),
                }}
              />
              <ConfirmationDialog
                disableOuterClick
                variant="success"
                open={openReopenSuccess}
                title="Tonase Kebun berhasil dikembalikan ke Draft!"
                onClickOuterDialog={() => setOpenReopenSuccess(false)}
                primaryButtonProps={{
                  label: 'Ok',
                  onClick: () => setOpenReopenSuccess(false),
                }}
              />
              <ConfirmationDialog
                disableOuterClick
                variant="error"
                open={openReopenError}
                title="Gagal Membuka Kunci Tonase Kebun"
                message={reopenErrorMessage}
                onClickOuterDialog={() => setOpenReopenError(false)}
                primaryButtonProps={{
                  label: 'Ok',
                  onClick: () => setOpenReopenError(false),
                }}
              />
              < GardenTonnageDetail
                selectedValue={selectedRow}
                open={openDialogDetail}
                onClose={handleClickOpen}
              />
            </> :
            <>
              {
                loading ?
                  <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
                    <CircularIndeterminate />
                  </Box>
                  :
                  < EmptyStateModule orgName='Tonase Kebun' moduleName='Tonase Kebun' {...props} />
              }
            </>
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
            < EmptyStateModule orgName='Tonase Kebun' moduleName='' {...props} />
        }
      </>
  )
}

interface GardenTonnageScreenProps extends ComponentProps {
  GardenTonnage?: GardenTonnageType['id']
  division?: DivisionType['id']
  block?: BlockType['id']
  title?: string
}
const GardenTonnageScreen: React.FC<GardenTonnageScreenProps> = (props) => {
  const [state, updateContext] = React.useState<
    TableState<GardenTonnageType, Partial<GardenTonnagePagingParams>>
  >({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      gardenTonnageRead: useAccessValue(roleModules, Access.GARDEN_TONNAGE_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.gardenTonnageRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.gardenTonnageRead])
  /**
   * Perform clean up after using context
   */

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.harvest?.gardenTonnageRead ?
      <Container maxWidth={false}>
        <GardenTonnageTableContext.Provider value={{ state, updateContext }}>
          <GardenTonnageToolbar {...props} />
          <GardenTonnageTable {...props} />
        </GardenTonnageTableContext.Provider>
      </Container>
      :
      <></>
  )
}

export default GardenTonnageScreen