import React, {ChangeEvent, MouseEvent, useContext, useEffect} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {HTTPErrorType} from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import EmptyStateModule from '@app/presentation/components/empty-state'
import {
    TableState, useRefreshTable,
} from '@domain/utils/hooks/material-table'
import {EmptyState} from '@app/presentation/components/icons'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import {LoadingButton} from '@mui/lab'
import Grid from '@mui/material/Grid'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close';
import {BlockType} from '@app/model/Block'
import {DivisionType} from '@app/model/Division'
import {Theme} from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import {getDateTimeWithMonths} from '@app/presentation/utils/data'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import Link from '@components/link'
import SPBTableContext, {SPBTableContextType} from './context'
import parseInt from 'lodash/parseInt'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import CircularProgress from '@mui/material/CircularProgress'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {SPBPagingParams, SPBType, SPBTypeEditResponse} from '@app/model/Spb'
import routes from '@presentation/Routes'
import CheckIcon from '@mui/icons-material/Check'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import PopoverIconButton from '@components/popover-icon-button'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import SPBDialog from './DialogSPB'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import PrintSuratJalanButton from './_components/PrintSuratJalanButton'


const useStyles = makeStyles((theme: Theme) => ({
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

const CreateSPBButton: React.FC<SPBScreenProps> = (props) => {
    const context = useContext<SPBTableContextType>(SPBTableContext)
    const openCloseState = React.useState(false)
    const refreshTable = useRefreshTable(SPBTableContext)
    const [open, setOpenDialog] = openCloseState
    const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
    const access = {
        harvest: {
            spbManage: useAccessValue(roleModules, Access.SPB_MANAGE)
        }
    }

    async function getDataTable() {
        await props?.dispatch?.ePlantation?.spb?.getSPBPaging({
            limit: 10,
            page: 0,
            sort: 'createdAt:asc',
        })
    }

    return (
        <>
            {
                Boolean(access?.harvest?.spbManage) && (
                    <Button
                    onClick={() => setOpenDialog(true)}
                    className={'whitespace-nowrap px-10'}
                >
                    Tambah SPB
                </Button>
                )
            }

            <SPBDialog
                {...props}
                openCloseState={openCloseState}
                callback={() => {
                    refreshTable()
                    getDataTable()
                }}
            />
        </>
    )
}

const SearchSPBTonnage: React.FC<ComponentProps> = (props) => {
    const context = useContext<SPBTableContextType>(SPBTableContext)
    const refreshTable = useRefreshTable(SPBTableContext)
    const [activeLabel, setActiveLabel] = React.useState('')
    const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
        {label: 'No. Nota (PO/DO)', value: null},
        {label: 'Nama Organisasi', value: null},
        {label: 'Jenis Angkutan', value: null},
        {label: 'Nama PKS', value: null},
        {label: 'Nama Supir', value: null},
    ])
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        context.updateContext({
            ...context.state,
            params: {
                ...context.state?.params,
                driver: (activeLabel === 'Nama Supir') ? event.target.value : '',
                poNumber: (activeLabel === 'No. Nota (PO/DO)') ? event.target.value : '',
                organization: (activeLabel === 'Nama Organisasi') ? event.target.value : '',
                pksName: (activeLabel === 'Nama PKS') ? event.target.value : '',
                transportType: (activeLabel === 'Jenis Angkutan') ? event.target.value : ''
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
                driver: advancedSearches.find((advanced) => advanced.label === 'Nama Supir')?.value!,
                organization: advancedSearches?.find((advanced) => advanced?.label === 'Nama Organisasi')?.value!,
                poNumber: advancedSearches?.find((advanced) => advanced?.label === 'No. Nota (PO/DO)')?.value!,
                pksName: advancedSearches?.find((advanced) => advanced?.label === 'Nama PKS')?.value!,
                transportType: advancedSearches?.find((advanced) => advanced?.label === 'Jenis Angkutan')?.value!,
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
const ExportSPBCSVButton: React.FC<ComponentProps> = props => {
    const statusNetwork = networkStatus()
    const context = useContext<SPBTableContextType>(SPBTableContext)
    const {data, loading, error} = props.db.ePlantation.spb.exportCsvStatus
    const dataPaging = props.db?.ePlantation?.spb?.spbPaging?.data
    const [openError, setError] = React.useState(false)
    const [open, setOpen] = React.useState(false)
    const handleClick = async () => {
        try {
            await props.dispatch.ePlantation?.spb?.exportSPBCsv({})
            setOpen(false)
        } catch (e) {
            setOpen(false)
            setError(true)
        }
    }
    useEffect(() => {
        return () => {
            props.dispatch.ePlantation.spb?.clearStateExportCsv()
        }
    }, [])
    return (
        <>
            <LoadingButton
                variant="contained"
                disabled={dataPaging?.docs?.length === 0}
                loading={loading}
                onClick={() => setOpen(true)}
                className={'whitespace-nowrap px-10'}>Export .csv</LoadingButton>
            <ConfirmationDialog
                open={open}
                title={'Anda yakin akan mengekspor data SPB?'}
                message={'Data SPB akan diekspor dalam format.csv'}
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

const SortingButton: React.FC<ComponentProps> = props => {
    const context = useContext<SPBTableContextType>(SPBTableContext)
    const selected = context.state?.params?.sort
    const CheckList = (
        <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
            <CheckIcon fontSize={'small'} />
        </ListItemIcon>
    )

    return (
        <PopoverIconButton active={Boolean(selected)}>
            {({anchorEl, setAnchorEl, handleClose}) => {
                const handleClickItem = (sort: SPBPagingParams['sort']) => {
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
                                onClick={() => handleClickItem('poNumber:asc')}
                                sx={{
                                    backgroundColor: selected === 'poNumber:asc' ? '#f5ecd3' : 'transparent',
                                    color: selected === 'poNumber:asc' ? `#F0B10D` : 'inherit',
                                }}
                            >
                                <Typography sx={{color: 'inherit'}}>No.Nota PO/DO A-Z</Typography>
                                {selected === 'poNumber:asc' ? CheckList : null}
                            </MenuItem>
                            <MenuItem
                                onClick={() => handleClickItem('poNumber:desc')}
                                sx={{
                                    backgroundColor: selected === 'poNumber:desc' ? '#f5ecd3' : 'transparent',
                                    color: selected === 'poNumber:desc' ? `#F0B10D` : 'inherit',
                                }}
                            >
                                <Typography sx={{color: 'inherit'}}>No.Nota PO/DO Z-A</Typography>
                                {selected === 'poNumber:desc' ? CheckList : null}
                            </MenuItem>
                            <MenuItem
                                onClick={() => handleClickItem('createdAt:desc')}
                                sx={{
                                    backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                                    color: selected === 'createdAt:desc' ? `#F0B10D` : 'inherit',
                                }}
                            >
                                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                                {selected === 'createdAt:desc' ? CheckList : null}
                            </MenuItem>
                            <MenuItem
                                onClick={() => handleClickItem('updatedAt:desc')}
                                sx={{
                                    backgroundColor: selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                                    color: selected === 'updatedAt:desc' ? `#F0B10D` : 'inherit',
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

const SPBToolbar: React.FC<SPBScreenProps> = (props) => {
    return (
        <Box>
            <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
                <div style={{flex: 8}}>
                    <Typography variant={'h1'}>Surat Pengantar Buah</Typography>
                </div>
            </Box>
            <Box
                className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
            >
                <SearchSPBTonnage {...props} />
                <Box mr={1} />
                <SortingButton {...props} />
                <Box mr={1} />
                <ExportSPBCSVButton {...props} />
                <Box mr={1} />
                <CreateSPBButton {...props} />
            </Box>
        </Box>
    )
}

const EmptyDataComp: React.FC<ComponentProps> = props => {
    const s = useStyles()
    const q = props.router?.query as {id: string, dateGardenTonnage: string}
    // const orgName = props.db.ePlantation.GardenTonnage.GardenTonnageDetail.data || ""
    // const dateText = q?.dateGardenTonnage ? getDateTimeArrayIndo(q?.dateGardenTonnage) : ""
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
function GardenTonnageDetail(props: any) {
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
                        Detail SPB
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
                                <td className={"pb-3"}><Typography variant={'subtitle2'}>Netto</Typography></td>
                                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {`${props?.selectedValue?.netto} Kg` || '0 Kg'}</Typography></td>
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
                                        <TableRow sx={{background: "#E5E5E5", }}>
                                            <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                                            <TableCell className={classes.th} rowSpan={2}>Jumlah Janjang</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody >
                                        {
                                            props?.selectedValue?.gardenTonnageBlocks?.map((row: any, i: any) => (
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

const SPBTable: React.FC<ComponentProps> = props => {
    const statusNetwork = networkStatus()
    const refreshTable = useRefreshTable(SPBTableContext)
    const s = useStyles()
    const [selectedRow, selectRow] = React.useState<any>()
    const [selectedDeleteRow, setSelectedDeleteRow] = React.useState<any>()
    const [dialogInfoAfterDelete, setDialogInfoAfterDelete] = React.useState<{type: 'success' | 'info' | 'error' | 'idle', message: string}>({
        type: 'idle',
        message: ''
    })
    const [openDialogDetail, setOpenDialogDetail] = React.useState(false)
    const context = useContext<SPBTableContextType>(SPBTableContext)
    const handleClickOpen = () => {
        setOpenDialogDetail(!openDialogDetail);
    };

    const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
    const access = {
        harvest: {
            spbManage: useAccessValue(roleModules, Access.SPB_MANAGE)
        }
    }

    // const error = props.db.ePlantation.gardenTonnage.deleteStatus?.error as HTTPErrorType
    const resultDelete = props.db.ePlantation.gardenTonnage.deleteStatus
    const [curPage, setCurPage] = React.useState(0)
    const [openEdit, setOpenEdit] = React.useState(false)
    const [selectedEditRow, setSelectedEditRow] = React.useState<SPBTypeEditResponse | null>(null)
    async function getDataTable() {
        try {
            await props.dispatch.ePlantation.spb.getSPBPaging({
                page: context?.state?.params?.page || 0,
                limit: context?.state?.params?.limit || 10,
                sort: context?.state?.params?.sort || `poNumber:asc`,
                driver: context?.state?.params?.driver || '',
                poNumber: context?.state?.params?.poNumber || '',
                organization: context?.state?.params?.organization || '',
                pksName: context?.state?.params?.pksName || '',
                transportType: context?.state?.params?.transportType || ''
            }).unwrap()
        } catch (e) {
        }
    }
    const {data, loading} = props.db?.ePlantation?.spb?.spbPaging

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            getDataTable()
        }, 1000);
        return () => clearTimeout(delayDebounceFn);
    }, [context?.state?.params?.driver, context?.state?.params?.limit || 10, context?.state?.params?.page, context?.state?.params?.poNumber, context?.state?.params?.sort, context?.state?.params?.organization, context?.state?.params?.pksName, context?.state?.params?.transportType])


    const isValidJsonString = (message: any) => {
        try {
            JSON.parse(message)
            return true
        } catch (e) {
            return false
        }
    }
    return (
        <>
            {
                Array.isArray(data?.docs) && data?.docs.length > 0 ?
                    <>
                        <TableContainer component={Paper} className="my-5">
                            <Table sx={{minWidth: 650}} size="small" aria-label="simple table" style={{position: "relative"}}>
                                <TableHead >
                                    <TableRow sx={{background: "#E5E5E5", }}>
                                        <TableCell className={s.th} rowSpan={2}>Tanggal</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>No. Nota (PO/DO)</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>Organisasi</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>Nama PKS</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>Jenis Angkutan</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>No.Kendaraan</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>Nama Supir</TableCell>
                                        <TableCell className={s.th} rowSpan={2}>Janjang Kirim</TableCell>
                                        {
                                            access.harvest?.spbManage &&
                                            <TableCell className={s.th} rowSpan={4}>Aksi</TableCell>
                                        }
                                    </TableRow>
                                </TableHead>
                                <TableBody >
                                    {
                                        Array.isArray(data?.docs) && data?.docs?.map((row: any, i: any) => {
                                            return (
                                                <TableRow
                                                    key={row?.po?.poNumber! + `${i}`}
                                                    sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                                                >
                                                    <TableCell className={s.td} component="th" scope="row">
                                                        {getDateTimeWithMonths(row?.date) || '-'}
                                                    </TableCell>
                                                    <TableCell className={s.td} >{row?.po?.poNumber || '-'}</TableCell>
                                                    <TableCell className={s.td} >{row?.organization?.name || '-'}</TableCell>
                                                    <TableCell className={s.td} >{row?.pksName || '-'}</TableCell>
                                                    <TableCell className={s.td} >{row?.transportType === 1 ? 'Angkutan Dalam' : 'Borongan'}</TableCell>
                                                    <TableCell className={s.td} >{row?.item?.serialNumber || '-'}</TableCell>
                                                    <TableCell className={s.td} >{row?.driver || '-'}</TableCell>
                                                    <TableCell className={s.td + `font-semibold no-underline`} color={'#3AA2F4'} style={{textAlign: 'center'}}>
                                                        <Link href={routes.spb + `/${row?.id}`} className={'font-semibold no-underline'} color={'#3AA2F4'}>{'Lihat Detail'}</Link>
                                                    </TableCell>
                                                    {
                                                        access?.harvest?.spbManage &&
                                                        <TableCell className={s.td} >
                                                            <div className="flex">
                                                                <div style={{flex: 1}}>
                                                                    <IconButton
                                                                        onClick={async () => {
                                                                            const r = await props?.dispatch?.ePlantation?.spb?.getSPBDetail({id: row?.id!}).unwrap()
                                                                            setSelectedEditRow(r?.data?.response)
                                                                            setTimeout(() => {
                                                                                setOpenEdit(true)
                                                                            }, 600)
                                                                        }}
                                                                    >
                                                                        <CreateOutlinedIcon />
                                                                    </IconButton>
                                                                    {row?.id && <PrintSuratJalanButton spbData={row} {...props} />}
                                                                    <IconButton
                                                                        onClick={() => {
                                                                            setSelectedDeleteRow(row)
                                                                        }}
                                                                    >
                                                                        <DeleteOutlineOutlinedIcon />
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
                            sx={{marginTop: -3}}
                            {...props}
                            component="div"
                            rowsPerPageOptions={[
                                {value: 10, label: "10"},
                                {value: 20, label: "20"},
                                {value: 30, label: "30"},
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

                        <SPBDialog
                            {...props}
                            router={props.router}
                            openCloseState={[openEdit, setOpenEdit]}
                            isEdit={true}
                            isDetail={true}
                            initEditValue={selectedEditRow!}
                            callback={() => {
                                refreshTable()
                                getDataTable()
                            }}
                        />

                        <ConfirmationDialog
                            disableOuterClick
                            open={selectedDeleteRow !== undefined}
                            title={'Anda yakin ingin menghapus SPB?'}
                            message={'Menghapus SPB akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
                            variant={'error'}
                            onClickOuterDialog={() => {
                                setSelectedDeleteRow(undefined)
                            }}
                            primaryButtonProps={{
                                label: 'Hapus',
                                onClick: async () => {
                                    try {
                                        await props.dispatch.ePlantation.spb.deleteSPB({id: selectedDeleteRow?.id}).unwrap()
                                        setSelectedDeleteRow(undefined)
                                        setDialogInfoAfterDelete(previousValue => {
                                            return {
                                                ...previousValue,
                                                type: 'success',
                                                message: 'SPB berhasil dihapus'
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
                                                    message: parsed?.message || 'Gagal menghapus SPB'
                                                }
                                            })
                                        } else {
                                            setDialogInfoAfterDelete(previousValue => {
                                                return {
                                                    ...previousValue,
                                                    type: 'error',
                                                    message: 'Gagal menghapus SPB'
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
                        />

                        <ConfirmationDialog
                            disableOuterClick
                            variant={dialogInfoAfterDelete.type === 'error' ? 'error' : dialogInfoAfterDelete.type === 'idle' ? 'info' : 'success'}
                            title={dialogInfoAfterDelete?.message}
                            open={dialogInfoAfterDelete.type !== 'idle'}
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

                        {/* <ConfirmationDialog
                            disableOuterClick
                            variant={resultDelete?.error ? 'error' : 'success'}
                            open={}
                            title={'SPB berhasil dihapus!'}
                            onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
                            primaryButtonProps={{
                                label: 'Ok',
                                onClick: () => {
                                    getDataTable()
                                    openCloseDeleteSuccess[1](false)
                                }
                            }}
                        /> */}
                        <GardenTonnageDetail
                            selectedValue={selectedRow}
                            open={openDialogDetail}
                            onClose={handleClickOpen}
                        />
                    </> :
                    <>
                        {
                            loading ?
                                <Box style={{alignItems: "center", display: "flex", justifyContent: "center"}}>
                                    <CircularIndeterminate />
                                </Box>
                                :
                                < EmptyStateModule orgName='SPB' moduleName='SPB' {...props} />
                        }
                    </>
            }
        </>
    )
}

interface SPBScreenProps extends ComponentProps {
    division?: DivisionType['id']
    block?: BlockType['id']
    title?: string
}
const SPBScreen: React.FC<SPBScreenProps> = (props) => {
    const [state, updateContext] = React.useState<
        TableState<SPBType, Partial<SPBPagingParams>>
    >({refreshKey: 0})

    useEffect(() => {
        return () => {
            updateContext({refreshKey: 0})
        }
    }, [])

    return (
        <Container maxWidth={false}>
            <SPBTableContext.Provider value={{state, updateContext}}>
                <SPBToolbar {...props} />
                <SPBTable {...props} />
            </SPBTableContext.Provider>
        </Container>
    )
}

export default SPBScreen