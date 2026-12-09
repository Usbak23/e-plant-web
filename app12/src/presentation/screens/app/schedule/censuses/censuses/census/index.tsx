import {ComponentProps} from '@app/model/ComponentProps'
import {useSelector} from 'react-redux'
import React, {useEffect} from 'react'
import {RootState} from '@domain/redux/store'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import ListItemText from '@mui/material/ListItemText'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import Typography from '@mui/material/Typography'
import {Theme} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import {
  BjrCensusIcon,
  CalendarIcon, DivisionAreaIcon, JanjangCensusIcon, JanjangPerBlokCensusIcon, JmlPokokCensusIcon, JumlahBlockIcon, LuasBlokCensusIcon, OrganisasiNameIcon, PersonIcon, PokokDiperiksaCensusIcon, SPHIcon, TonaseCensusIcon, TonHaCensusIcon, TotalPokokIcon
} from '@app/presentation/components/icons'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import {CensusMonth, CensusPagingParams, CensusType} from '@app/model/Census'
import routes from '@presentation/Routes'
import {TableState} from '@domain/utils/hooks/material-table'
import {HTTPErrorType} from '@app/model/ResponseType'
import CreateOrEditCensusDialog from '../_components/create-or-edit-dialog'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import CensusTableContext from '../context'
import * as  _ from 'lodash'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import {fixedTwoNum} from '@app/presentation/utils/data'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  buttonDeleteHeader: {
    background: '#E95675',
    color: '#FFF',
    border: 'none'
  },
  widthAvatar: {
    minWidth: 50,
  }
}))

const monthList = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const DeleteCensus: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const q = props?.router?.query as {divisionId: string, year: string}
  const censusId = props.router.query?.id as string
  const error = props.db.ePlantation.census.deleteStatus.error as HTTPErrorType

  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.census.clearStateDeleteCensus()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.census?.deleteCensus({id: censusId}).unwrap()
      setDialogSuccess(true)
      setOpenDialog(false)
    } catch (e) {
      setDialogError(true)
      setOpenDialog(false)
    }
  }
  return (
    <div>
      <Button size="small" variant={'contained'} color={'error'} onClick={() => setOpenDialog(true)}>
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={'Anda yakin ingin menghapus Sensus?'}
        message={'Menghapus sensus akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={success}
        title={'Sensus berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            props.router.push(routes.censuses + `/${q?.divisionId}/?year=` + q?.year)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          open={errorDelete}
          title={'Periksa internet atau server anda'}
          variant={error?.severity || 'error'}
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
          open={errorDelete}
          title={error?.message || 'Error'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
            }
          }}
        />
      }
    </div>
  )
}

const EditCensusButtonHeader: React.FC<ComponentProps & {data: CensusType}> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      <CreateOrEditCensusDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        initEditValue={props.data}
        callback={async () => {
          await props.dispatch.ePlantation.census?.getCensusDetail({id: props.router.query?.id as string}).unwrap()
        }}
      />
    </div>
  )
}

const CensussCardScreen: React.FC<ComponentProps & {census?: string}> = props => {
  const classes = useStyles()
  const censusId = props.router.query?.id as string
  const censusDetail = useSelector((state: RootState) => state.ePlantation?.census?.censusDetail?.data)
  useEffect(() => {
    if (censusId) {
      props?.dispatch?.ePlantation?.census?.getCensusDetail({id: censusId})
    }
  }, [censusId])

  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{censusDetail?.numberCensus || '-'}</Typography>
          <div className={'flex-grow'} />
          <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
            <EditCensusButtonHeader data={censusDetail}  {...props} router={props.router} />
          </Button>
          <Box mr={1} />
          <DeleteCensus {...props} />
        </div>
        <Grid container spacing={0} mt={2}>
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
                  primary="Nama Organisasi"
                  secondary={censusDetail?.block?.division?.organization?.name}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Nama Organisasi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.block?.division?.organization?.name || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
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
                  secondary={censusDetail?.block?.division?.name}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Divisi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.block?.division?.name || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon style={{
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
                  primary="Tahun Tanam"
                  secondary={censusDetail?.block?.plantingYear?.join(', ')}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Tahun Tanam</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.block?.plantingYear?.join(', ')}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <LuasBlokCensusIcon style={{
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
                  primary="Luas Blok (Ha)"
                  secondary={censusDetail?.block?.blockArea}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Luas Blok (Ha)</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.block?.blockArea || '-'}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JmlPokokCensusIcon style={{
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
                  primary="Jumlah Pokok"
                  secondary={censusDetail?.totalTree}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Jumlah Pokok</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.totalTree}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PokokDiperiksaCensusIcon style={{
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
                  primary="Pokok Diperiksa"
                  secondary={censusDetail?.totalTreeChecked}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Pokok Diperiksa</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.totalTreeChecked}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JanjangCensusIcon style={{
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
                  primary="Janjang Diperiksa"
                  secondary={censusDetail?.totalFruit}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Janjang Diperiksa</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.totalFruit}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JanjangCensusIcon style={{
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
                  primary="Rata-Rata Janjang"
                  secondary={censusDetail?.averageFruit}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Rata-Rata Janjang</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.averageFruit}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JanjangPerBlokCensusIcon style={{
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
                  primary="Janjang per Blok"
                  secondary={censusDetail?.totalFruitOfBlock}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Janjang per Blok</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.totalFruitOfBlock}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <BjrCensusIcon style={{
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
                  primary="BJR per Blok"
                  secondary={censusDetail?.bjr}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>BJR per Blok</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.bjr}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TonaseCensusIcon style={{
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
                  primary="Tonase per Blok"
                  secondary={censusDetail?.totalTonnage}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Tonase per Blok</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.totalTonnage}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TonHaCensusIcon style={{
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
                  primary="Yield(Ton/Ha)"
                  secondary={censusDetail?.tonnagePerHectare}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Yield(Ton/Ha)</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{censusDetail?.tonnagePerHectare}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </>
  )
}

interface CMScreen extends ComponentProps {
  title?: string
  census?: CensusMonth[]
}
const CensusMonthScreen: React.FC<CMScreen> = props => {
  return (
    <div>
      <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap mb-4'}>{props.title}</Typography>
      {props?.census?.map((row, i) => (
        <TableCard
          key={i}
          style={{display: 'flex', justifyContent: 'space-between', marginBottom: 20}}
        >
          <TableCardRow col={1}>
            <Typography variant={'subtitle2'}>Bulan</Typography>
            <Typography className={'font-semibold'}>
              {row?.month && monthList[Number(row?.month || 0) - 1]}
            </Typography>
          </TableCardRow>
          <TableCardRow col={1}>
            <Typography variant={'subtitle2'}>Persentase</Typography>
            <Typography className={'font-semibold'}>
              {row.percentage}%
            </Typography>
          </TableCardRow>
          <TableCardRow col={1}>
            <Typography variant={'subtitle2'}>Total Tonase</Typography>
            <Typography className={'font-semibold'}>
              {fixedTwoNum(_.toNumber(row?.scatter)) || 0}
            </Typography>
          </TableCardRow>
          <TableCardRow col={2}>
            <Typography variant={'subtitle2'}>Janjang per Bulan</Typography>
            <Typography className={'font-semibold'}>
              {fixedTwoNum(_.toNumber(row?.janjangPerMonth)) || 0}
            </Typography>
          </TableCardRow>
        </TableCard>
      ))}
    </div>
  )
}

const CensusScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<CensusType, Partial<CensusPagingParams>>>({refreshKey: 0})
  const census = props.db.ePlantation.census.censusDetail.data?.censusMonths

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      censusRead: useAccessValue(roleModules, Access.CENSUS_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.censusRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.censusRead])
  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    access?.schedule?.censusRead ?
      <Container maxWidth={false}>
        <CensusTableContext.Provider value={{state, updateContext}}>
          <CensussCardScreen {...props} />
        </CensusTableContext.Provider>
        {census ? <CensusMonthScreen {...props} title={'Sensus Perbulan'} census={census} /> : <Typography variant={'h3'}>Loading</Typography>}
      </Container>
      :
      <></>
  )
}

export default CensusScreen