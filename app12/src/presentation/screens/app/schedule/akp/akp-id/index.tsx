import {ComponentProps} from "@app/model/ComponentProps"
import React, {useContext, useEffect, ChangeEvent, MouseEvent} from 'react'
import makeStyles from "@mui/styles/makeStyles"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import Button from "@mui/material/Button"
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from '@mui/material/ListItemText'
import Container from "@mui/material/Container"
import {getDateTimeArrayIndo} from '@app/presentation/utils/data'
import SearchBox from "@app/presentation/components/search-box"
import {TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import TableCard from "@app/presentation/components/table-card";
import TableCardRow from "@app/presentation/components/table-card-row";
import Table from '@components/table'
import ConfirmationDialog from '@components/confirmation-dialog'
import {toNumber} from 'lodash'
import routes from '@presentation/Routes'
import _ from 'lodash'
import CircularIndeterminate from '@app/presentation/components/loading/loading';

import {
  CalendarHarvestDateIcon,
  OrganisasiNameIcon,
  PembuatAkpIcon,
  TotalTandanIcon,
  TotalPokokSurveyIcon,
  PercentageAkpIcon,
  DivisionAreaIcon,
  OrganisasiPinkIcon
} from '@app/presentation/components/icons'
import CreateOrEditAkpDialog from "@presentation/screens/app/schedule/akp/_components/create-or-edit-akp-dialog"
import {AkpLinePagingParams, AkpLinesType, AkpType} from "@app/model/Akp"
import AkpLineTableContext, {AkpLineTableContextType} from "./context"
import {Theme} from '@mui/material/styles'
import {HTTPErrorType} from "@app/model/ResponseType"
import Access from "@domain/utils/accesses"
import {useAccessValue} from "@domain/utils/hooks/access"
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  widthAvatar: {
    minWidth: 50,
  },
  customIcon: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
    display: 'none !important'
  }

}))

const EditAkpButtonHeader: React.FC<ComponentProps & {data: AkpType}> = props => {
  const akpId = props.router?.query.id as string
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const query = props.router.query as {id: string}
  const updateAkp = () => {
    props.dispatch.ePlantation.akp.getAkponDetail({id: query?.id!})
  }
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      <CreateOrEditAkpDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        initEditValue={props.data}
        callback={updateAkp}
      />
    </div>
  )
}


const DeleteButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const detail = props.db.ePlantation.akp.akponDetail.data
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = React.useState(false)
  const [dialogSuccess, setDialogSuccess] = React.useState(false)
  const error = props.db.ePlantation.akp.deleteStatus.error as HTTPErrorType

  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.akp.clearStateDeleteAkp()
  }

  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.akp.deleteAkp({id: detail?.id}).unwrap()
      setDialogSuccess(true)
      setOpenDialog(false)
    } catch (e) {
      setDialogError(true)
      setOpenDialog(false)
    }
  }

  return (
    <>
      <Button size="small" variant={'contained'} color={'error'} onClick={() => setOpenDialog(true)}>
        Hapus
      </Button>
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
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={dialogSuccess}
        title={'AKP berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            props.router.push(routes.akp)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          open={dialogError}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || error?.message}
          variant={error?.severity}
          onClickOuterDialog={() => setDialogError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
            }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          open={dialogError}
          title={error?.errorDetail?.title || 'Error'}
          message={error?.errorDetail?.message || error?.message}
          variant={error?.severity}
          onClickOuterDialog={() => setDialogError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
            }
          }}
        />
      }
    </>
  )
}

const AkpCardScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const {loading, error, data} = props.db.ePlantation.akp.akponDetail
  const detailAkpId = props.router.query?.id as string

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      akpManage: useAccessValue(roleModules, Access.AKP_MANAGE),
    },
  }
  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>
            {data?.numberAkp || '-'}
          </Typography>
          <div className={'flex-grow'} />
          {access?.schedule?.akpManage &&
            <>
              <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                <EditAkpButtonHeader {...props} data={data} {...props} router={props.router} />
              </Button>
              <Box mr={1} />
              <DeleteButton {...props} />
            </>
          }
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarHarvestDateIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tanggal Panen"
                  secondary={data?.harvestDate && getDateTimeArrayIndo(data?.harvestDate?.toString())[1] || '-'}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Tanggal Panen</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.harvestDate && getDateTimeArrayIndo(data?.harvestDate?.toString())[1] || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          {/* Organisasi */}
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Organisasi"
                  secondary={data?.block?.division?.organization?.name || '-'}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Organisasi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.block?.division?.organization?.name || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          {/* Divisi */}
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  secondary={data?.block?.division?.name || '-'}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Divisi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.block?.division?.name || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic', color: "#515151"
                  }}
                  primary="Luas Blok (Ha)"
                  secondary={data?.block?.blockArea || '-'}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Luas Blok (Ha)</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.block?.blockArea || '-'}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TotalTandanIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: "italic"
                  }}
                  primary="Total Tandan (Survey)"
                  secondary={data?.totalBunches || 0}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Total Tandan (Survey)</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.totalBunches || 0}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TotalPokokSurveyIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: "italic"
                  }}
                  primary="Total Pokok (Survey)"
                  secondary={data?.totalTree || 0}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Total Pokok (Survey)</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.totalTree || 0}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PercentageAkpIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: "italic"
                  }}
                  primary="% AKP"
                  secondary={(data?.akpPercent === undefined || data?.akpPercent === null) ? '0 %' : parseFloat(toNumber(data?.akpPercent)?.toFixed(2)) + ' %'}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>% AKP</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{(data?.akpPercent === undefined || data?.akpPercent === null) ? '0 %' : parseFloat(toNumber(data?.akpPercent)?.toFixed(2)) + ' %'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flext-start">
              <ListItemAvatar className={classes.widthAvatar} >
                <PembuatAkpIcon style={{
                  width: 41,
                  height: 41
                }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Pembuat AKP"
                  secondary={_.isEmpty(data?.user || '') ? '-' : `${data?.user?.name} - ${data?.user?.nip} - ${data?.user?.role?.name}`}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Pembuat AKP</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{_.isEmpty(data?.user || '') ? '-' : `${data?.user?.name} - ${data?.user?.nip} - ${data?.user?.role?.name}`}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </>
  )

}

const SearcAkpLine: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const context = useContext<AkpLineTableContextType>(AkpLineTableContext)
  const refreshTable = useRefreshTable(AkpLineTableContext)
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        numbersOfLines: event.target.value
      }
    })
  }
  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }
  return (
    <SearchBox
      isAKP={true}
      className={classes.customIcon}
      onInputChange={handleChange}
      onClickSearch={handleSearch}
    />
  )
}

const AkpLineTable: React.FC<ComponentProps> = ({router, ...props}) => {
  const context = useContext<AkpLineTableContextType>(AkpLineTableContext)
  const akpId = router?.query?.id as string
  const searching = context?.state?.params && context?.state?.params?.numbersOfLines || ""
  const dataList = props.db.ePlantation.akp.akponDetail.data?.akpLines || []

  return (
    <>
      <Table
        Context={AkpLineTableContext}
        data={searching === "" ? dataList : dataList.filter((row, i) => row.numbersOfLines === searching)}
        columns={[
          {
            render(row: AkpLinesType) {
              return (
                <TableCard
                  style={{display: 'flex', justifyContent: 'space-between'}}
                >
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Nomor Baris</Typography>
                    <Typography className={'font-semibold'}>{row?.numbersOfLines || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={10} className={'flex flex-col items-center '}>
                    <Typography variant={'subtitle2'} >Total Pokok</Typography>
                    <Typography className={'font-semibold pr-12'}>{row?.totalTree || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1} >
                    <div className={'flex-nowrap'} />
                    <Typography variant={'subtitle2'}>Total Tandan</Typography>
                    <Typography className={'font-semibold'}>{row?.totalBunches || '-'}</Typography>
                    {/* </div> */}
                  </TableCardRow>
                </TableCard>
              )
            }
          }
        ]}
      />
    </>
  )

}

const AkpLinesScreen: React.FC<ComponentProps> = props => {
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h3'} component={'h2'} className={'whitespace-nowrap'}>Total Baris</Typography>
      <Box mr={80} />
      <SearcAkpLine {...props} />
    </Box>
  )
}

const AkpDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<AkpLinesType, Partial<AkpLinePagingParams>>>({refreshKey: 0})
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
      <AkpLineTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <AkpCardScreen {...props} />
          <AkpLinesScreen {...props} />
          <AkpLineTable {...props} />
        </Container>
      </AkpLineTableContext.Provider>
      :
      <></>
  )
}

export default AkpDetailScreen