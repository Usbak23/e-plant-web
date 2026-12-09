import {ComponentProps} from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import React, {ChangeEvent, useContext, MouseEvent, useEffect, Component} from 'react'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import AkpTableContext, {AkpTableContextType} from '../../context'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import CreateOrEditAkpDialog from '@app/presentation/screens/app/schedule/akp/_components/create-or-edit-akp-dialog'
import {AkpType, AkpPagingParams} from '@app/model/Akp'
import SearchBox, {AdvancedSearch} from '@app/presentation/components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import MenuItem from '@mui/material/MenuItem'
import {LoadingButton} from '@mui/lab'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import {HTTPErrorType, RESTAPIResponse} from '@app/model/ResponseType'
import {getAkponPaging} from '@domain/redux/e-plantation/akp/actions'
import Table from '@app/presentation/components/table'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import Link from '@components/link'
import IconButton from '@mui/material/IconButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import routes from '@presentation/Routes'
import {getDateTimeArrayIndo} from '@app/presentation/utils/data'
import {AxiosResponse} from 'axios'
import {toNumber} from 'lodash'
import EmptyStateModule from '@app/presentation/components/empty-state'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import Paper from '@mui/material/Paper'
import Grid from "@mui/material/Grid"
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import {DivisionAreaIcon, CalendarIcon, OrganisasiPinkIcon} from "@app/presentation/components/icons"
import makeStyles from '@mui/styles/makeStyles'
import {Theme} from '@mui/material/styles'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  isStandarize: {
    [theme.breakpoints.up('md')]: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: "2px"
    },
    [theme.breakpoints.down('md')]: {
      marginTop: "7px"
    }
  }
}))

const AKPCardScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const q = props.router.query as {divisionId: string, dateAKP: string}
  const {data, error, loading} = props.db.ePlantation.division.divisionDetail
  const dateInd = q?.dateAKP === undefined ? '-' : getDateTimeArrayIndo(q?.dateAKP)
  const dateStr = `${dateInd[0]} ${dateInd[1]}`
  return (
    <div className='grid'>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <Grid container spacing={0}>
          <Grid item xs={12} md={4}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiPinkIcon
                  sx={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Nama Organisasi"
                  // @ts-ignore
                  secondary={loading ? '-' : (data?.organization?.name === undefined || null ? '-' : data?.organization?.name)}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Nama Organisasi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : (data?.organization?.name === undefined || null ? '-' : data?.organization?.name)}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon
                  sx={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  // @ts-ignore
                  secondary={loading ? '-' : (data?.name === undefined || null ? '-' : data?.name)}
                />
              </Box>
            */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Deskripsi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : (data?.name === undefined || null ? '-' : data?.name)}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon
                  sx={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tanggal"
                  secondary={loading ? '-' : dateStr}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Tanggal</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : dateStr}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )

}

const SearchAkp: React.FC<ComponentProps> = props => {
  const context = useContext<AkpTableContextType>(AkpTableContext)
  const refreshTable = useRefreshTable(AkpTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'No. AKP', value: null},
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        numberAkp: (activeLabel === 'No. AKP') || (activeLabel === '') ? event.target.value : '',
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
        numberAkp: advancedSearches.find((advanced) => advanced.label === 'No. AKP')?.value!,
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
            if (advanced.label === 'No. AKP') {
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

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<AkpTableContextType>(AkpTableContext)
  const selected = context.state?.params?.sort

  const CheckList = (
    <ListItem className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItem>
  )

  return (
    <PopoverIconButton active={Boolean(selected)} >
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: AkpPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort
            }
          })
          handleClose()
        }
        return (
          <div>
            <div>
              <Typography className={'font-bold'}>Urutkan</Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('numberAkp:asc')}
                sx={{
                  backgroundColor: selected === 'numberAkp:asc' ? '#f5ecd3' : 'transparent',
                  color: selected === 'numberAkp:asc' ? '#F0B10D' : 'inherit'
                }}
              >
                <Typography sx={{color: 'inherit'}}>No.AKP A-Z</Typography>
                {selected === 'numberAkp:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('numberAkp:desc')}
                sx={{
                  backgroundColor: selected === 'numberAkp:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'numberAkp:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>No.AKP Z-A</Typography>
                {selected === 'numberAkp:desc' ? CheckList : null}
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

const CreateAkpButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(AkpTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-14'}
      >
        Tambah AKP
      </Button>
      <CreateOrEditAkpDialog
        {...props}
        openCloseState={openCloseState}
        callback={refreshTable}
      />
    </>
  )
}

const ExportAkpCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const dataArrAkp = props.db.ePlantation.akp.akponPaging.data
  const {loading, error, data} = props.db.ePlantation.akp.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.akp.exportAkponCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.akp.clearStateExportAkpCsv()
    }
  }, [])

  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        variant={'contained'}
        disabled={dataArrAkp?.docs?.length === 0}
      >
        Export.csv
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data AKP?'}
        message={'Data AKP akan diekspor dalam format.csv'}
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
          variant={error?.severity}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={error?.severity}
          onClickOuterDialog={() => setError(false)}
        />
      }
    </>
  )
}

const AkpToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      akpManage: useAccessValue(roleModules, Access.AKP_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'}>AKP</Typography>
      <Box mr={20} />
      <SearchAkp {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <ExportAkpCsvButton {...props} />
      {access?.schedule?.akpManage &&
        <>
          <Box mr={1} />
          <CreateAkpButton {...props} />
        </>
      }
    </Box>
  )
}

const DeleteAkpButton: React.FC<
  ComponentProps
  & {
    data: AkpType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = (props) => {

  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.akp.clearStateDeleteAkp()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.akp.deleteAkp({id: props.data?.id})
        .unwrap()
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
        title={`Anda yakin ingin menghapus AKP?`}
        message={
          'Menghapus AKP akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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


const AkpTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const classes = useStyles()
  const context = useContext<AkpTableContextType>(AkpTableContext)
  const refreshTable = useRefreshTable(AkpTableContext)
  const [selectedRow, selectRow] = React.useState<AkpType | null>(null)
  const [dialogEdit, setDialogEdit] = React.useState(false)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.akp.deleteStatus.error as HTTPErrorType
  const q = props.router.query as {divisionId: string, dateAKP: string}
  const {data, loading} = props.db.ePlantation.division?.divisionDetail
  const query = createQueryTable<AkpType, AkpPagingParams>(
    {
      page: context.state.params?.page || 0,
      limit: context.state.params?.limit || 10,
      sort: context.state.params?.sort || `createdAt:${'desc'}`,
      numberAkp: context.state.params?.numberAkp,
      divisionId: q.divisionId,
      date: q.dateAKP
    },
    getAkponPaging
  )

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      akpManage: useAccessValue(roleModules, Access.AKP_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={AkpTableContext}
        data={query}
        columns={[
          {
            render(row: AkpType) {
              return (
                <TableCard style={{display: 'flex', justifyContent: 'space-between'}}>
                  <TableCardRow col={2.25}>
                    <Typography variant={'subtitle2'}>No.AKP</Typography>
                    <Link href={routes.akp + `/${data?.id}/detail` + `/${row.id}/?dateAKP=${q.dateAKP}`}
                      className={'font-semibold no-underline'}
                      color={'#F0B10D'}
                    >
                      {row.numberAkp || '-'}
                    </Link>
                  </TableCardRow>
                  <TableCardRow col={2.25}>
                    <Typography variant={'subtitle2'}>% AKP</Typography>
                    <Typography className={'font-semibold'}>{parseFloat(toNumber(row?.akpPercent)?.toFixed(2)) || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.25}>
                    <Typography variant={'subtitle2'}>Total Pokok (Survey)</Typography>
                    <Typography className={'font-semibold'}>{row?.totalTree || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Total Tandan (Survey)</Typography>
                    <Typography className={'font-semibold'}>{row?.totalBunches || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.75}>
                    <div className={classes.isStandarize}>
                      <Box
                        component="div"
                        sx={{
                          display: 'inline',
                          p: 1,
                          color:
                            row?.isStandard === false ? '#E95675' : '#00B098',
                          bgcolor: row?.isStandard === false ? 'rgba(233, 86, 117, 0.15)' : ' rgba(0, 176, 152, 0.15)',
                          borderColor:
                            row?.isStandard === false ? 'rgba(233, 86, 117, 0.15)' : ' rgba(0, 176, 152, 0.15)',
                          border: '1px solid transparant',
                          borderRadius: "30px",
                          fontSize: '0.8rem',
                          fontWeight: '500',
                        }}
                      >
                        {
                          row?.isStandard === false ? 'Tidak Sesuai Standar' : 'Sesuai Standar'
                        }
                      </Box>
                    </div>
                  </TableCardRow>
                  {
                    access?.schedule?.akpManage &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton onClick={async () => {
                          const id = row?.id as string
                          const res: AxiosResponse<RESTAPIResponse<AkpType>> = await props.dispatch.ePlantation.akp.getAkponDetail({id}).unwrap()
                          const akp = res.data.response
                          selectRow(akp)
                          setDialogEdit(true)
                        }}>
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteAkpButton
                          {...props}
                          router={props.router}
                          data={row}
                          openCloseError={openCloseDeleteError}
                          openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
        localization={{
          body: {
            emptyDataSourceMessage: (
              <EmptyStateModule orgName='AKP' moduleName=''  {...props} />
            )
          }
        }}
      />
      {
        access?.schedule?.akpManage &&
        < CreateOrEditAkpDialog
          {...props}
          router={props.router}
          isEdit={true}
          openCloseState={[dialogEdit, setDialogEdit]}
          initEditValue={selectedRow!}
          callback={() => {
            refreshTable()
            setDialogEdit(false)
            selectRow(null)
          }}
        />
      }
      {
        statusNetwork === 'Offline' || error?.code === '409' ?
          (
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity}
              open={openCloseDeleteError[0]}
              title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : `Anda tidak dapat menghapus AKP!` || 'Error'}
              message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : `AKP digunakan di dalam Taksasi. Hapus Taksasi untuk melanjutkan!` || 'Terjadi kesalahan'}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => openCloseDeleteError[1](false),
              }}
            />
          ) :
          (
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity}
              open={openCloseDeleteError[0]}
              title={error?.message || 'Error'}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => openCloseDeleteError[1](false),
              }}
            />
          )
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'AKP berhasil dihapus!'}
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



const AKPScreen: React.FC<ComponentProps> = (props) => {
  const [state, updateContext] =
    React.useState<TableState<AkpType, Partial<AkpPagingParams>>>({refreshKey: 0})
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      akpRead: useAccessValue(roleModules, Access.AKP_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.akpRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.akpRead])
  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    access?.schedule?.akpRead ?
      <AkpTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <AKPCardScreen {...props} />
          <AkpToolbar {...props} />
          <AkpTable {...props} />
        </Container>
      </AkpTableContext.Provider>
      :
      <></>
  )
}


export default AKPScreen

