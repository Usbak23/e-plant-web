import React, {ChangeEvent, useContext, useState, useEffect, Fragment} from 'react'
import Button from "@mui/material/Button"
import Box from "@mui/material/Box"
import {ComponentProps} from "@app/model/ComponentProps"
import ConfirmationDialog from '@components/confirmation-dialog'
import Container from "@mui/material/Container"
import EmptyStateModule from '@app/presentation/components/empty-state'
import {getDateTimeWithMonths} from "@app/presentation/utils/data"
import Grid from "@mui/material/Grid"
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import ListItemAvatar from "@mui/material/ListItemAvatar"
import makeStyles from "@mui/styles/makeStyles";
import Paper from "@mui/material/Paper"
import {Theme} from '@mui/material/styles'
import routes from '@app/presentation/Routes'
import SearchBox from '@components/search-box'
import SPBTableContext, {SPBTableContextType} from '../../context'
import {SPBBlockType, SPBPagingParams, SPBType, SPBTypeEditResponse} from '@app/model/Spb'
import {TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import TableBody from '@mui/material/TableBody'
import {ListItemIcon, MenuItem, TableContainer} from '@mui/material'
import TableHead from '@mui/material/TableHead'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Typography from '@mui/material/Typography'
import LoadingButton from '@mui/lab/LoadingButton'
import {
  BlueCalendarIcon,
  OrangeFileIcon,
  GreenPKSIcon,
  PinkTransportIcon,
  GreenSerialNumberIcon,
  PurpleUserIcon
} from '@components/icons'
import SPBDialog from '../../DialogSPB'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'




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
  customIcon: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
    display: 'none !important'
  }
}))

const DeleteSPBButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [stateDel, openDialogDelete] = useState(false)
  const error = props.db.ePlantation.spb.deleteStatus?.error
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const db = props?.db
  const detail: SPBType = db.ePlantation.spb.spbDetail.data
  const q = props.router.query as {id: string}

 

  useEffect(() => {
    if (q.id) {
      props.dispatch.ePlantation.spb.getSPBDetail({id: q.id as string})
    }
  }, [q.id])

  return (
    <Fragment>
      <Button
        variant={'outlined'}
        className={'ml-2'}
        onClick={() => openDialogDelete(true)}
      >
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        open={stateDel}
        title={'Anda yakin ingin menghapus SPB?'}
        message={'Menghapus SPB akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => openDialogDelete(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.spb.deleteSPB({id: detail.id || q?.id || ''}).unwrap()
              openDialogDelete(false)
              openCloseDeleteSuccess[1](true)
            } catch (e) {
              openDialogDelete(false)
              openCloseDeleteError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            openDialogDelete(false)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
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
          open={openCloseDeleteError[0]}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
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
        title={'SPB berhasil dihapus!'}
        open={openCloseDeleteSuccess[0]}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            openCloseDeleteSuccess[1](false)
            props.router.push(routes.spb)
          }
        }}
      />
    </Fragment>
  )

}

const UpdateSPBButton: React.FC<ComponentProps> = props => {
  const db = props.db
  const [stateEdit, openDialogEdit] = useState(false)
  const q = props.router.query as {id: string}
  useEffect(() => {
    if (q.id) {
      props.dispatch.ePlantation.spb.getSPBDetail({id: q.id})
    }
  }, [q.id])
  const detail: SPBType | SPBTypeEditResponse = db.ePlantation.spb.spbDetail.data
  const refreshTable = useRefreshTable(SPBTableContext)
  const cardHeader = () => {
    // @ts-ignore
    props.dispatch.ePlantation.spb.getSPBDetail({id: q?.id || q?.spbId as string})
  }

  return (
    <Fragment>
      <Button
        className={'ml-2'}
        onClick={() => openDialogEdit(true)}
      >
        Ubah
      </Button>
      <SPBDialog
        openCloseState={[stateEdit, openDialogEdit]}
        isDetail={true}
        isEdit={true}
        callback={() => {
          cardHeader()
          refreshTable()

        }}
        // @ts-ignore
        initEditValue={detail}
        {...props}
      />
    </Fragment>
  )
}

const ExportSPBPDFButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const detailSPB = props.db.ePlantation.spb.spbDetail.data
  const q = props.router.query as {id: string}
  const {loading, error} = props.db.ePlantation.spb.exportCsvStatus
  const [openError, setOpenError] = useState(false)
  const [open, setOpen] = useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.spb.exportSPBCsv({spbId: detailSPB?.id || q?.id || ''})
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setOpenError(true)
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.spb.clearStateExportCsv()
    }
  }, [])

  return (
    <Fragment>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7 ml-2'}
        sx={{
          color: '#FFFF',
          backgroundColor: '#24272B',
          '&: hover': {
            backgroundColor: '#24272B',
            color: '#FFF'
          }
        }}
      >
        Ekspor .pdf
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data SPB?'}
        message={'Data SPB akan diekspor dalam format.pdf'}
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
          onClickOuterDialog={() => setOpenError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setOpenError(false)}
        />
      }
    </Fragment>
  )

}

const CardSPBcreen: React.FC<ComponentProps> = props => {
  const detailSPB = props?.db?.ePlantation?.spb?.spbDetail?.data
  const query = props.router.query as {divisionId: string, dateBpbks: string, foremanId: string}
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
      harvest: {
          spbManage: useAccessValue(roleModules, Access.SPB_MANAGE)
      }
  }
  return (
    <div
      className={'p-4 md:p-8 rounded my-10'}
      style={{
        backgroundColor: '#F0F0F0'
      }}
    >
      <div className={'flex'}>
        <Typography className={'flex-grow'} variant={'h3'} component={'h2'}>{detailSPB?.organization?.name || '-'}</Typography>
        <div>
          <Fragment>
            {
              Boolean(access?.harvest?.spbManage) && (
                <>
                  <DeleteSPBButton {...props} />
                  <UpdateSPBButton {...props} />
                </>
              )
            }
            <ExportSPBPDFButton {...props} />
          </Fragment>
        </div>
      </div>
      <Grid container spacing={3} className={'mt-1'}>
        <Grid item xs={12} md={4} className={'flex'}>
          <ListItemAvatar>
            <BlueCalendarIcon style={{width: 40, height: 40}} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'} fontWeight={'bold'}>Tanggal</Typography>
            <Typography variant='subtitle2' fontStyle={'italic'}>{getDateTimeWithMonths(detailSPB?.date) || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={4} className={'flex'}>
          <ListItemAvatar>
            <OrangeFileIcon style={{width: 40, height: 40}} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'} fontWeight={'bold'}>No.Nota (PO/DO)</Typography>
            <Typography variant='subtitle2' fontStyle={'italic'}>{detailSPB?.po?.poNumber || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={4} className={'flex'}>
          <ListItemAvatar>
            <GreenPKSIcon style={{width: 40, height: 40}} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'} fontWeight={'bold'}>Nama PKS</Typography>
            <Typography variant='subtitle2' fontStyle={'italic'}>{detailSPB?.pksName || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={4} className={'flex'}>
          <ListItemAvatar>
            <PinkTransportIcon style={{width: 40, height: 40}} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'} fontWeight={'bold'}>Jenis Angkutan</Typography>
            <Typography variant='subtitle2' fontStyle={'italic'}>{detailSPB?.transportType === 1 ? 'Angkutan Dalam' : 'Borongan' || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={4} className={'flex'}>
          <ListItemAvatar>
            <GreenSerialNumberIcon style={{width: 40, height: 40}} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'} fontWeight={'bold'}>No. Kendaraan</Typography>
            <Typography variant='subtitle2' fontStyle={'italic'}>{`${detailSPB?.item?.name} - ${detailSPB?.item?.serialNumber}` || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={4} className={'flex'}>
          <ListItemAvatar>
            <PurpleUserIcon style={{width: 40, height: 40}} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'} fontWeight={'bold'}>Nama Supir</Typography>
            <Typography variant='subtitle2' fontStyle={'italic'}>{detailSPB?.driver || '-'}</Typography>
          </div>
        </Grid>
      </Grid>
    </div>
  )
}

const SearchSPB: React.FC<ComponentProps> = (props) => {
  const classes = useStyles()
  const context = useContext<SPBTableContextType>(SPBTableContext)
  const refreshTable = useRefreshTable(SPBTableContext)
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        searchingDetailLocalQuery: event.target.value
      }
    })
  }

  const handleSearch = () => {
    refreshTable()
  }
  return (
    <>
      <SearchBox
        isSPB={true}
        className={classes.customIcon}
        onInputChange={handleChange}
        onClickSearch={handleSearch}
      />
      <Box mr={1} />
      <SortingBlockButtonLocally {...props} />
      <Box mr={1} />
    </>

  )
}

const TableSPB: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const statusNetwork = networkStatus()
  const context = useContext<SPBTableContextType>(SPBTableContext)
  const searching = context?.state?.params && context?.state?.params?.searchingDetailLocalQuery
  const sortedBy = context?.state?.params && context?.state?.params?.sortingDetailLocal
  const spbBlcks = props.db.ePlantation.spb?.spbDetail?.data?.spbBlocks
  const dataFilter = [...(!searching ? spbBlcks : spbBlcks?.filter((row, index) => {
    return row?.block?.code?.toLowerCase()?.includes(searching?.toLowerCase())
  })) || []].sort((a: any, b: any) => {
    if (sortedBy == 'block_code:desc') {
      return -1
    }
    return 1
  })

  return (
    dataFilter && dataFilter?.length > 0 ?
      <>
        <div style={{display: 'grid'}}>
          {/* @ts-ignore */}
          <TableContainer component={Paper}>
            <Table size="small" aria-label="simple table" style={{position: "relative"}}>
              <TableHead>
                <TableRow sx={{background: '#E5E5E5'}}>
                  <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Tahun Tanam</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Janjang</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Brondolan</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Handling</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Lansiran</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Kg Kebun</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Kg PKS</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>BJR Kebun</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>BJR PKS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {
                  dataFilter?.map((row: SPBBlockType, index: any) => {
                    return (
                      <TableRow key={row?.id + `${index}`}
                        sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                      >
                        <TableCell className={classes.td} >{row?.block?.code || '-'}</TableCell>
                        <TableCell className={classes.td} >{(row?.block?.plantingYear || [])?.join(', ') || '-'}</TableCell>
                        <TableCell className={classes.td} >{row?.totalJanjang || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.brondolan || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.handlingEachUnit || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.lansiran || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.gardenKg || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.pksKg || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.gardenBjr || 0}</TableCell>
                        <TableCell className={classes.td} >{row?.pksBjr || 0}</TableCell>
                      </TableRow>
                    )
                  })
                }
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </>
      :
      < EmptyStateModule orgName='SPB' moduleName='' {...props} />



  )
}


const SPBToolbar: React.FC<ComponentProps> = props => {
  return (
    <>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <Typography variant={'h3'} component={'h2'} className={'whitespace-nowrap'}>Janjang Kirim</Typography>
        <Box mr={80} />
        <SearchSPB {...props} />
      </Box>
    </>
  )
}

const DetailSPBScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<SPBType, Partial<SPBPagingParams>>>({refreshKey: 0})

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    <Container maxWidth={false}>
      <SPBTableContext.Provider value={{state, updateContext}}>
        <CardSPBcreen {...props} />
        <SPBToolbar {...props} />
        <TableSPB {...props} />
      </SPBTableContext.Provider>
    </Container>
  )

}

const SortingBlockButtonLocally: React.FC<ComponentProps> = props => {
  const context = useContext<SPBTableContextType>(SPBTableContext)
  const selected = context.state?.params?.sortingDetailLocal
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: SPBPagingParams['sortingDetailLocal']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sortingDetailLocal: sort,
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
                onClick={() => handleClickItem('block_code:asc')}
                sx={{
                  backgroundColor: selected === 'block_code:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'block_code:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Blok A-Z</Typography>
                {selected === 'block_code:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('block_code:desc')}
                sx={{
                  backgroundColor: selected === 'block_code:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'block_code:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Blok Z-A</Typography>
                {selected === 'block_code:desc' ? CheckList : null}
              </MenuItem>

            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

export default DetailSPBScreen

