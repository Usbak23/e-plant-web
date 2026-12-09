import {ComponentProps} from '@app/model/ComponentProps'
import React, {useEffect} from 'react'
import {makeStyles} from '@mui/styles'
import {
  CoordinatIcon,
  CoordinatBlueIcon,
  DivisionAreaIcon,
  BlockPurpleIcon,
  BJRGreenIcon,
  SPHOrangeIcon,
  JumlahBarisIcon,
  JumlahBarisPinkIcon,
  HarvestChapelIcon,
  KapelPanenIcon,
  MandorPanenIcon,
  CalendarYellowIcon,
  TotalPokoBlueIcon,
  OrganisasiNameIcon,
  TahunTanamIcon2,
  TotalPokokIcon,
  VarietasIcon,
  VarietasGreenIcon,
} from '@app/presentation/components/icons'
import {useRouter} from 'next/router'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Button from '@components/button'
import Grid from '@mui/material/Grid'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import {Theme} from '@mui/material/styles'
import TPHScreen from '@presentation/screens/app/master/tph'
import ConfirmationDialog from '@components/confirmation-dialog'
import routes from '@presentation/Routes'
import {HTTPErrorType} from '@app/model/ResponseType'
import CreateOrEditBlockDialog from '@presentation/screens/app/master/blocks/_components/create-or-edit-dialog'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import * as _ from 'lodash'
import isUndefined from 'lodash/isUndefined'
import isNull from 'lodash/isNull'
import TPHTableContext, {
} from '@presentation/screens/app/master/tph/context'
import {
  useRefreshTable,
} from '@domain/utils/hooks/material-table'
import {GeoJSON} from 'geojson'
import {BlockType} from '@app/model/Block'
import MapArea from '@app/presentation/components/geojson-openlayer'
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
  cardHeader: {
    background: "rgba(196, 196, 196, 0.12)"
  },
  fontHeader: {
    p: theme.typography.subtitle2
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
  subContent2: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  iconInCard: {
    fill: 'transparent !important'
  },
  widthAvatar: {
    minWidth: 53,
  }
}))

const EditButton: React.FC<ComponentProps> = props => {
  const detail = props.db.ePlantation.block.blockDetail.data
  const [open, setOpenDialog] = React.useState(false)
  const query = props.router.query as {id: string}
  const updateData = () => {
    props.dispatch.ePlantation.block.getBlockDetail({id: query?.id})
  }

  return (
    <>
      <Button size="small" variant="outlined" onClick={() => setOpenDialog(true)}>
        Ubah
      </Button>
      <CreateOrEditBlockDialog
        {...props}
        openCloseState={[open, setOpenDialog]}
        isEdit={true}
        isDetail={true}
        blockDetailorg={detail?.division?.organization?.id}
        initEditValue={detail}
        callback={updateData}
      />
    </>
  )
}

const DeleteDetailButtonBlok: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const detail = props.db.ePlantation.block.blockDetail.data
  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [dialogError, setDialogError] = React.useState(false)
  const error = props.db.ePlantation.block.deleteStatus.error as HTTPErrorType

  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.division.clearStateDeleteDivision()
  }

  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.block
        .deleteBlock({id: detail.id})
        .unwrap()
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
        title={`Anda yakin ingin menghapus Blok?`}
        message={
          `Menghapus blok akan menghapus data di dalamnya dan tidak dapat dikembalikan.`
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
        open={success}
        title={'Blok berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            props.router.push(routes.blocks)
          },
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={dialogError}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ''}
          onClickOuterDialog={() => setDialogError(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            },
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={dialogError}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ''}
          onClickOuterDialog={() => setDialogError(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            },
          }}
        />
      }
    </>
  )
}

const Header: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const blockDetail = props.db.ePlantation.block.blockDetail?.data
  const [selectedRowCode, setSelectedRowCode] = React.useState<BlockType['code'] | null>(null)
  const [geoJSON, setGeoJSON] = React.useState<GeoJSON | null>(null)
  const [dialogGeoJSON, openDialogGeoJson] = React.useState(false)
  const [doNotHaveGeoJSON, confirmDoNotHaveGeoJson] = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      blockManage: useAccessValue(roleModules, Access.BLOCK_MANAGE),
    },
  }

  const blockEachYears = (arr: string[]) => {
    if (arr?.length > 0) {
      const temp = []
      for (let i = 0; i < arr.length; i++) {
        temp.push(`${arr[i]} Ha`)
      }
      return temp.join(', ');
    } else {
      return '-'
    }
  }

  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{blockDetail?.code || '-'}</Typography>
          <div className={'flex-grow'} />
          {access?.master?.blockManage &&
            <>
              <EditButton {...props} />
              <Box mr={1} />
              <DeleteDetailButtonBlok {...props} />
            </>
          }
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
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Nama Organisasi</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{blockDetail?.division?.organization?.name || '-'}</Typography>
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
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Nama Divisi</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{blockDetail?.division?.name || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CoordinatBlueIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Koordinat</Typography>
                <Typography variant='subtitle2' fontStyle='italic'>
                  <Button
                    variant={'text'}
                    size={'small'}
                    sx={{
                      color: '#1390F2',
                      padding: 0,
                      minWidth: 0,
                      fontSize: '10px',
                      fontStyle: 'italic'
                    }}
                    onClick={() => {
                      if (blockDetail?.geoJson?.type) {
                        setSelectedRowCode(blockDetail?.code)
                        setGeoJSON(blockDetail.geoJson)
                        openDialogGeoJson(true)
                      } else {
                        confirmDoNotHaveGeoJson(true)
                      }
                    }}>
                    {blockDetail?.code || '-'}
                  </Button>
                </Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <BlockPurpleIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Luas Blok (Ha)</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{isUndefined(blockDetail?.blockArea) ? '-' : `${blockDetail?.blockArea} Ha`}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <BlockPurpleIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Luas Terpakai</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{isNull(blockDetail?.usedArea) ? '-' : `${blockDetail?.usedArea} Ha`}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <BlockPurpleIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Luas Tidak Terpakai</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{isNull(blockDetail?.unusedArea) ? '-' : `${blockDetail?.unusedArea} Ha`}</Typography>
              </div>
            </Box>
          </Grid>
          {/* SPH */}
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <SPHOrangeIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>SPH</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{isNull(blockDetail?.sph) ? '-' : `${blockDetail?.sph}`}</Typography>
              </div>
            </Box>
          </Grid>
          {/* BJR Icon */}
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <BJRGreenIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>BJR</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{isNull(blockDetail?.bjr) ? '-' : `${blockDetail?.bjr}`}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <HarvestChapelIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight="bold">Kapel Panen</Typography>
                <Typography variant="subtitle2" fontStyle={'italic'}>{isUndefined(blockDetail?.harvestChapel) ? '-' : blockDetail?.harvestChapel}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahBarisPinkIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Jumlah Baris</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{isUndefined(blockDetail?.numberOfLine) ? '-' : blockDetail?.numberOfLine}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <VarietasGreenIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Varietas</Typography>
                <Typography variant='subtitle2' fontStyle='italic'>{(blockDetail?.varieties || []).join(', ') || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3} />
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarYellowIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Tahun Tanam</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{(blockDetail?.plantingYear || []).join(', ')}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TotalPokoBlueIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Total Pokok</Typography>
                <Typography variant='subtitle2' fontStyle={'italic'}>{isUndefined(blockDetail?.totalTree) ? '-' : blockDetail?.totalTree}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TotalPokoBlueIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Luas Per Tahun Tanam</Typography>
                <Typography variant='subtitle2' fontStyle="italic">{blockEachYears(blockDetail?.blockAreaEachYear)}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
      {geoJSON &&
        <MapArea
          // @ts-ignore
          geoJSON={geoJSON!}
          openCloseState={[dialogGeoJSON, openDialogGeoJson]}
          title={`Peta ${selectedRowCode}`}
          submitButtonLabel={'Tutup'}
          submitButtonProps={{
            onClick: () => {
              openDialogGeoJson(false)
            }
          }}
        />
      }
      <ConfirmationDialog
        open={doNotHaveGeoJSON}
        title={'Blok ini tidak memiliki GeoJSON'}
        variant={'error'}
        onClickOuterDialog={() => confirmDoNotHaveGeoJson(false)}
      />
    </>
  )
}

const BlockScreen: React.FC<ComponentProps> = props => {
  const router = useRouter()
  const blockId = router.query?.id as string
  const blockDetail = props.db.ePlantation.block.blockDetail?.data

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      blockRead: useAccessValue(roleModules, Access.BLOCK_READ),
      tphRead: useAccessValue(roleModules, Access.TPH_READ),
    },
  }
  useEffect(() => {
    if ((access?.master?.tphRead === false) && (access?.master?.blockRead === false)) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.tphRead, access?.master?.blockRead])

  return (
    access?.master?.blockRead ?
      <Container maxWidth={false}>
        <Header {...props} />
        {access?.master?.tphRead && blockId
          ? <TPHScreen {...props} block={blockId} organization={blockDetail?.division?.organization?.id} division={blockDetail?.division?.id} title={'TPH Terkait'} />
          : <></>
        }
      </Container>
      :
      <></>
  )

}

export default BlockScreen