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
import { DivisionPinkIcon, FileBlueIcon, DivisionAreaIcon, OrangeClockIcon, ThreeBlueBarIcon, RejectedCommentIcon, PersonResponsibleIcon, OrganizationPurpleIcon, PermintaanIcon, CalendarOrangeIcon, BlueBlockIcon, MasterIcon } from "@app/presentation/components/icons";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CreateOrEditMyRequestDialog
  from '@presentation/screens/app/request/list-request/_components/cancel-dialog'
import { TableState } from '@domain/utils/hooks/material-table'
import { Theme } from '@mui/material/styles'
import { useRefreshTable } from '@domain/utils/hooks/material-table'
import MyRequestContext from "../contex";
import { MyRequestPagingParams, MyRequestType, RequestReasonFormData } from "@app/model/MyRequest";
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import { getDateTimeArrayIndo, getDateTimeWithMonths, rupiah } from "@app/presentation/utils/data"
import { DivisionType } from "@app/model/Division";
import PurposeDetailPopover from "../../_components/detail-purpose-popover";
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

const RejectMyRequestButton: React.FC<ComponentProps & { data: MyRequestType }> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(MyRequestContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ditolak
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

const ApproveMyRequestButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [stateDelOpen, setStateDelOpen] = useState(false)
  const q = props?.router?.query as { month: string, year: string, divisionId: string, requestId: string }
  const error = props.db.ePlantation.myRequest.deleteStatus?.error
  const openCloseApproveError = useState(false)
  const openCloseApproveSuccess = useState(false)
  const db = props.db
  const detail: MyRequestType = db.ePlantation.myRequest.myRequestsDetail.data
  return (
    <>
      <Button size="small" sx={{
        background: "#00B098",
        color: "white"
      }} variant={'contained'} color={'success'} onClick={() => setStateDelOpen(true)}>
        Setujui
      </Button>
      <ConfirmationDialog
        disableOuterClick
        open={stateDelOpen}
        title={'Anda yakin ingin setujui Permintaan?'}
        message={'Menerima permintaan akan menyetujui data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'warning'}
        onClickOuterDialog={() => setStateDelOpen(true)}
        primaryButtonProps={{
          label: 'Ya',
          onClick: async () => {
            try {
              const values: RequestReasonFormData = {
                status: "Disetujui",
                notes: ""
              }
              await props.dispatch.ePlantation.myRequest.updateProcessMyRequest({ ...values, id: detail?.id! }).unwrap()
              setStateDelOpen(false)
              openCloseApproveSuccess[1](true)
            } catch (e) {
              setStateDelOpen(false)
              openCloseApproveError[1](true)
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
          open={openCloseApproveError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => openCloseApproveError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseApproveError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          open={openCloseApproveError[0]}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => openCloseApproveError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseApproveError[1](false)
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
        title={'Permintaan berhasil disetujui!'}
        open={openCloseApproveSuccess[0]}
        onClickOuterDialog={() => openCloseApproveSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: async () => {
            await props?.dispatch?.ePlantation?.myRequest?.getMyRequestDetail({ id: q?.requestId }).unwrap()
            openCloseApproveSuccess[1](false)
          }
        }}
      />
    </>
  )
}

const MyRequestTableScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const myRequestDetail = useSelector((state: RootState) => state.ePlantation.myRequest.myRequestsDetail.data)
  const detailDivision: DivisionType = props.db.ePlantation.division.divisionDetail.data
  const [readMore, setReadMore] = useState(false)
  const [readMores, setReadMores] = useState(false)

  const rejectionsNotes = myRequestDetail?.requestHistories?.filter((e) => e?.notes !== null)?.map((e) => e.notes)?.toString()
  const renderElement = () => {
    return (
      <PurposeDetailPopover {...props} id={myRequestDetail?.id} module={myRequestDetail?.purpose} />
    )
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestManage: useAccessValue(roleModules, Access.LISTREQUEST_MANAGE),
    },
  }
  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{myRequestDetail?.requestNumber || '-'}</Typography>
          <div className={'flex-grow'} />
          {access?.myRequest?.myRequestManage &&
            myRequestDetail?.status === "Menunggu Persetujuan"
            &&
            <>
              <ApproveMyRequestButton {...props} />
              <Box mr={1} />
              <Button size="small" variant="outlined" sx={{ background: "#E95675", color: "white" }} color="error" className={classes.buttonChangeHeader}>
                <RejectMyRequestButton
                  data={props.db.ePlantation.myRequest?.myRequestsDetail?.data}
                  {...props}
                  router={props.router}
                />
              </Button>
            </>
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
                <DivisionAreaIcon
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
        </Grid>
      </Paper>
    </>
  )
}
const MyRequestDetailListScreen: React.FC<ComponentProps> = props => {
  const myRequestDetail = props?.db?.ePlantation?.myRequest?.myRequestsDetail?.data
  return (
    <Box className="mb-5">
      <Box className="mb-5">
        <Typography variant={'h3'}>Riwayat Permintaan</Typography>

      </Box>
      <Box>
        {(myRequestDetail?.requestHistories?.length || 0) > 0 ? myRequestDetail?.requestHistories?.map((r: any, index: any) => {
          const dates = getDateTimeArrayIndo((r?.date!))[1]
          const time = getDateTimeArrayIndo(r?.date!)[2]
          return (
            <TableCard
              key={`${index}-${r.id}`}
              style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 15 }}
            >
              <TableCardRow col={4}>
                <Typography variant={'subtitle2'}>Waktu</Typography>
                <Typography
                  className={'font-semibold no-underline'}
                >
                  {`${dates} ${time}` || '-'}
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
        }) :
          <></>
        }
      </Box>
    </Box>
  )
}

const MyRequestDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<MyRequestType, Partial<MyRequestPagingParams>>>({ refreshKey: 0 })
  const q = props.router.query as { requestId: string }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestRead: useAccessValue(roleModules, Access.LISTREQUEST_READ),
    },
  }
  useEffect(() => {
    if (access?.myRequest?.myRequestRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.myRequest?.myRequestRead])
  useEffect(() => {
    props?.dispatch?.ePlantation?.myRequest?.getMyRequestDetail({ id: q?.requestId })
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])
  return (
    // access?.master?.organizationRead ?
    <Container maxWidth={false}>
      <MyRequestContext.Provider value={{ state, updateContext }}>
        <MyRequestTableScreen {...props} />
      </MyRequestContext.Provider>
      <MyRequestDetailListScreen {...props} />
      {/* {(access?.master?.divisionRead && q.id) && */}
      {/* < DivisionScreen {...props} title={'Divisi Terkait'} organization={q?.id} isDetailOrg={true} /> */}
      {/* } */}
    </Container>
    // :
    // <></>
  )
}

export default MyRequestDetailScreen