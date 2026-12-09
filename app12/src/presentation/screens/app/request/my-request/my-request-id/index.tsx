import { ComponentProps } from "@app/model/ComponentProps";
import { useSelector } from "react-redux";
import React, { useEffect, useState } from "react";
import { RootState } from "@domain/redux/store";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container"
import ListItemText from "@mui/material/ListItemText"
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import makeStyles from "@mui/styles/makeStyles";
import { DivisionPinkIcon, FileBlueIcon, DivisionAreaIcon, ThreeBlueBarIcon, OrangeClockIcon, PersonResponsibleIcon, RejectedCommentIcon, OrganizationPurpleIcon, PermintaanIcon, CalendarOrangeIcon, BlueBlockIcon, MasterIcon } from "@app/presentation/components/icons";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CreateOrEditMyRequestDialog
  from '@presentation/screens/app/request/my-request/_components/create-or-edit-dialog'
import routes from '@presentation/Routes'
import { TableState } from '@domain/utils/hooks/material-table'
import { Theme } from '@mui/material/styles'
import { useRefreshTable } from '@domain/utils/hooks/material-table'
import MyRequestContext from "../contex";
import { MyRequestPagingParams, MyRequestType } from "@app/model/MyRequest";
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import { getDateTimeWithMonths, getDateTimeArrayIndo, rupiah } from "@app/presentation/utils/data";
import { DivisionType } from "@app/model/Division";
import PurposeDetailPopover from "../../_components/detail-purpose-popover";
import CircularIndeterminate from "@app/presentation/components/loading/loading";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  widthAvatar: {
    minWidth: 53,
  }
}))


const EditMyRequestButton: React.FC<ComponentProps & { data: MyRequestType }> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(MyRequestContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      {open === true &&
        <CreateOrEditMyRequestDialog
          {...props}
          openCloseState={openCloseState}
          isEdit={true}
          isDetail={true}
          initEditValue={props.data}
          callback={() => {
            refreshTable()
            props.dispatch.ePlantation.myRequest?.getMyRequestDetail({ id: props.router.query.requestId as string })
          }}
        />
      }
    </div>
  )
}

const DeleteMyRequestButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [stateDelOpen, setStateDelOpen] = useState(false)
  const error = props.db.ePlantation.myRequest?.deleteStatus?.error
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const db = props.db
  const detail: MyRequestType = db.ePlantation.myRequest?.myRequestsDetail?.data
  const q = props?.router?.query as { divisionId: string, month: string, year: string }
  return (
    <>
      <Button size="small" variant={'contained'} color={'error'} onClick={() => setStateDelOpen(true)}>
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        open={stateDelOpen}
        title={'Anda yakin ingin menghapus Permintaan?'}
        message={'Menghapus permintaan akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => setStateDelOpen(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.myRequest.deleteMyRequest({ id: detail?.id! }).unwrap()
              setStateDelOpen(false)
              openCloseDeleteSuccess[1](true)
            } catch (e) {
              setStateDelOpen(false)
              openCloseDeleteError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            setStateDelOpen(false)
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
        title={'Permintaan berhasil dihapus!'}
        open={openCloseDeleteSuccess[0]}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            openCloseDeleteSuccess[1](false)
            props.router.push(routes.myRequest + `/${q?.divisionId}/?year=${q?.year}&month=${q?.month}`)
          }
        }}
      />
    </>
  )
}

const MyRequestTableScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const myRequestDetail = useSelector((state: RootState) => state.ePlantation.myRequest?.myRequestsDetail?.data)
  const detailDivision: DivisionType = props.db.ePlantation.division.divisionDetail.data
  const rejectionsNotes = myRequestDetail?.requestHistories?.filter((e) => e?.notes !== null)?.map((e) => e.notes)?.toString()
  const [readMore, setReadMore] = useState(false)
  const [readMores, setReadMores] = useState(false)

  const renderElement = () => {
    return (
      < PurposeDetailPopover db={props.db} dispatch={props.dispatch} router={props.router} id={myRequestDetail?.id} module={myRequestDetail?.purpose} />
    )
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestManage: useAccessValue(roleModules, Access.MYREQUEST_MANAGE),
    },
  }
  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{myRequestDetail?.requestNumber || '-'}</Typography>
          <div className={'flex-grow'} />
          {access.myRequest.myRequestManage &&
            (myRequestDetail?.status === 'Menunggu Persetujuan')
            ?
            <>
              <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                <EditMyRequestButton
                  data={props.db.ePlantation.myRequest?.myRequestsDetail?.data}
                  {...props}
                  router={props.router}
                />
              </Button>
              <Box mr={1} />
              <DeleteMyRequestButton {...props} />
            </>
            :
            undefined
          }
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PermintaanIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Permintaan"
                  secondary={myRequestDetail?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarOrangeIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tanggal"
                  secondary={(myRequestDetail?.date === null || !myRequestDetail?.date) ? '-' : getDateTimeWithMonths(myRequestDetail.date)}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganizationPurpleIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Organisasi"
                  secondary={myRequestDetail?.division?.organization?.name || detailDivision?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionPinkIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  secondary={myRequestDetail?.division?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <BlueBlockIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Blok"
                  secondary={myRequestDetail?.blocks || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <MasterIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary={myRequestDetail?.type === "Uang Tunai" ? "Jumlah" : "Kuantitas"}
                  secondary={myRequestDetail?.type === 'Uang Tunai' ? rupiah.format(myRequestDetail?.qty || 0) : (myRequestDetail?.qty || 0)}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <ThreeBlueBarIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tipe Permintaan"
                  secondary={myRequestDetail?.type || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <FileBlueIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Sub Aktivitas"
                  secondary={myRequestDetail?.subActivity?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrangeClockIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Status"
                  secondary={myRequestDetail?.status || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PersonResponsibleIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Pengaju"
                  secondary={myRequestDetail?.user?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <ThreeBlueBarIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tujuan Permintaan"
                  // secondary={(myRequestDetail?.purpose === undefined || myRequestDetail?.purpose === null)
                  //   ? '-'
                  //   :
                  //   (
                  //     myRequestDetail?.purpose?.length >= 224 ?
                  //       <div className={'flex items-end'}>
                  //         {
                  //           `${myRequestDetail?.purpose?.substring(0, 224)} `
                  //         }
                  //         {renderElement()}
                  //       </div>
                  //       : `${myRequestDetail?.purpose}`)}
                  //@ts-ignore
                  secondary={(!readMore && myRequestDetail) && myRequestDetail?.purpose?.length > 300 ? myRequestDetail?.purpose?.slice(0, 300)?.concat('...') : myRequestDetail?.purpose || '-'}

                />
                {//@ts-ignore
                  (myRequestDetail?.purpose?.length > 300) &&
                  <small style={{ cursor: 'pointer' }} onClick={() => { setReadMore(!readMore) }}>{!readMore ? 'Lihat Selengkapnya' : 'Sembunyikan'}</small>
                }
              </Box>
            </Box>
          </Grid>
          {/* <Grid item xs={12} md={3} /> */}
          {(myRequestDetail?.status === 'Ditolak') &&
            <Grid item xs={12} md={6}>
              <Box p={1} display="flex" alignItems="flex-start">
                <ListItemAvatar className={classes.widthAvatar}>
                  <RejectedCommentIcon
                    style={{
                      fill: "#F4F4F4",
                      width: 40,
                      height: 40
                    }}
                  />
                </ListItemAvatar>
                <Box>
                  <ListItemText
                    primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                    secondaryTypographyProps={{
                      variant: 'caption', fontStyle: 'italic'
                    }}
                    primary="Alasan Penolakan"
                    //@ts-ignore
                    secondary={(!readMores && rejectionsNotes) && rejectionsNotes?.length > 300 ? rejectionsNotes?.slice(0, 300)?.concat('...') : rejectionsNotes || '-'}
                  />
                  {//@ts-ignore
                    (rejectionsNotes?.length > 300) &&
                    <small style={{ cursor: 'pointer' }} onClick={() => { setReadMores(!readMores) }}>{!readMores ? 'Lihat Selengkapnya' : 'Sembunyikan'}</small>
                  }
                </Box>
              </Box>
            </Grid>
          }
          {/* <Grid item xs={12} md={3} />
          <Grid item xs={12} md={3} /> */}
        </Grid>

      </Paper>
    </>
  )
}
const MyRequestDetailListScreen: React.FC<ComponentProps> = props => {
  const myRequestDetail = props?.db?.ePlantation?.myRequest?.myRequestsDetail?.data
  return (
    <Box>
      <Box className="mb-5">
        <Typography variant={'h3'}>Riwayat Permintaan</Typography>
      </Box>
      <Box>
        {
          myRequestDetail?.requestHistories?.map((r, index) => {
            const dates = getDateTimeArrayIndo((r?.date!))[1]
            const time = getDateTimeArrayIndo(r?.date!)[2]
            return (
              <TableCard key={`${index}-${r.id}`}
                style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 15 }}
              >
                <TableCardRow col={4}>
                  <Typography variant={'subtitle2'}>Waktu</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {(r.date === undefined || r.date === null) ? '-' : `${dates} ${time}`}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={4}>
                  <Typography variant={'subtitle2'}>Perubahan Status</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {r?.status || '-'}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={4}>
                  <Typography variant={'subtitle2'}>Pengguna</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {r?.user?.name || '-'}
                  </Typography>
                </TableCardRow>
              </TableCard>
            )
          })
        }
      </Box>
    </Box>
  )
}

const MyRequestDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<MyRequestType, Partial<MyRequestPagingParams>>>({ refreshKey: 0 })
  const q = props.router.query as { id: string }
  const getLoadingDetail = props.db.ePlantation.myRequest?.myRequestsDetail?.loading
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestRead: useAccessValue(roleModules, Access.MYREQUEST_READ),
    },
  }
  useEffect(() => {
    if (access?.myRequest?.myRequestRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.myRequest?.myRequestRead])
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])
  return (
    <MyRequestContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        {
          getLoadingDetail ?
            <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
              <CircularIndeterminate />
            </Box>
            :
            <>
              <MyRequestTableScreen {...props} />
              <MyRequestDetailListScreen {...props} />
            </>
        }

      </Container >
    </MyRequestContext.Provider >
  )
}

export default MyRequestDetailScreen
