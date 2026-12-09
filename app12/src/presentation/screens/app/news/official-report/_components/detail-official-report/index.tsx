import { ComponentProps } from "@app/model/ComponentProps"
import { useRefreshTable } from "@domain/utils/hooks/material-table"
import Container from "@mui/material/Container"
import React, { useState, useEffect, useContext, FC } from 'react'
import OfficialReportTableContext, { OfficialReportTableContextType } from "../../contex"
import CreateOrEditOfficialReportDialog from "../create-or-edit-dialog"
import { TableState } from '@domain/utils/hooks/material-table'
import {
  PurpleOrganizationIcon,
  JumlahBlockIcon,
  DivisionAreaIcon,
  CalendarOrangeIcon,
  SPHIcon,
  PersonResponsibleIcon,
  DocumentAttachedIcon,
  ImagePurpleIcon
} from "@app/presentation/components/icons"
import { useSelector } from "react-redux"
import { RootState } from "@domain/redux/store"
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Typography from "@mui/material/Typography"
import { DivisionType } from "@app/model/Division"
import { Theme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import makeStyles from "@mui/styles/makeStyles"
import { HTTPErrorType, RESTAPIResponse } from "@app/model/ResponseType"
import { officialReportAttachments, OfficialReportPagingParams, OfficialReportType } from "@app/model/OfficialReport"
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import Grid from '@mui/material/Grid'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from "@mui/material/ListItemText"
import { getDateTimeWithMonths } from "@app/presentation/utils/data"
import IconButton from '@mui/material/IconButton'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import Popover from '@mui/material/Popover'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { AxiosResponse } from 'axios'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import Link from "@components/link"
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import VisibilityIcon from '@mui/icons-material/Visibility';
import dynamic from 'next/dynamic'
import Skeleton from '@mui/material/Skeleton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import routes from "@app/presentation/Routes"
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface ViewerProps extends ComponentProps {
  visible?: boolean
  callback?: () => void
  images?: any
}

const ReactViewer = dynamic(
  () => import('react-viewer'),
  { ssr: false }
)

export const Viewer: FC<ViewerProps> = ({ visible, images, ...props }) => {
  return (
    <ReactViewer
      visible={visible}
      onClose={() => {
        if (props?.callback)
          props?.callback()
      }}
      images={images}
    />
  )
}

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  widthAvatar: {
    minWidth: 53,
  }
}))

const EditDetailOfficialReportButton: React.FC<ComponentProps & { data: OfficialReportType }> = props => {
  const openCloseState = useState(false)
  const refreshTable = useRefreshTable(OfficialReportTableContext)
  const [open, setOpenDialog] = openCloseState
  const detailData = () => {
    props?.dispatch?.ePlantation?.officialReport?.getOfficialReportDetail({ id: props.router?.query?.officialReportId as string })
  }
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>Ubah</div>
      {
        open === true &&
        <CreateOrEditOfficialReportDialog
          {...props}
          openCloseState={openCloseState}
          callback={() => {
            refreshTable()
            detailData()
          }}
          initEditValue={props.data}
          isEdit={true}
          isDetail={true}
        />
      }
    </div>
  )
}

const DeleteReportButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [stateDelOpen, setStateDelOpen] = useState(false)
  const error = props.db.ePlantation?.officialReport?.deleteOfficialReportStatus?.error as HTTPErrorType
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const db = props.db
  const detail: OfficialReportType = db.ePlantation?.officialReport?.officialReportDetail?.data
  const q = props?.router?.query as { divisionId: string, officialReportId: string, month: string, year: string }
  return (
    <>
      <Button size="small" variant="contained" color={"error"} onClick={() => setStateDelOpen(true)}>
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        open={stateDelOpen}
        title={'Anda yakin ingin menghapus Berita Acara?'}
        message={'Menghapus Berita Acara akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => setStateDelOpen(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation?.officialReport?.deleteOfficialReport({ id: detail?.id })?.unwrap()
              setStateDelOpen(false)
              openCloseDeleteSuccess[1](true)
              await props.router.push(routes?.getOfficialReportUrl(q?.divisionId, q?.year, q?.month))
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
    </>
  )
}

const OfficialReportTabelScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const detailReportOfficial = useSelector((state: RootState) => state.ePlantation?.officialReport?.officialReportDetail?.data)
  const detailDivision: DivisionType = props.db.ePlantation.division.divisionDetail.data
  const [readMore, setReadMore] = useState(false)
  const currentUserId = props?.db?.user?.currentUser?.data?.id
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  //@ts-ignore
  const access = {
    OfficialReport: {
      OfficialReportManage: useAccessValue(roleModules, Access.OFFICIAL_REPORT_MANAGE),
    },
  }
  return (
    <React.Fragment>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>
            {detailReportOfficial ? `${detailReportOfficial?.reportNumber} - ${detailReportOfficial?.subject}` : '-'}
          </Typography>
          <div className={'flex-grow'} />
          {access.OfficialReport.OfficialReportManage && (currentUserId === detailReportOfficial?.user?.id) &&
            <div className={'xs:flex-col md:flex-row flex'}>
              <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                <EditDetailOfficialReportButton
                  {...props}
                  data={props.db.ePlantation?.officialReport?.officialReportDetail?.data}
                  router={props.router}
                />
              </Button>
              <Box mr={1} />
              <DeleteReportButton {...props} />
            </div>
          }
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PurpleOrganizationIcon
                  style={{
                    fill: "#f4f4f4",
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
                  secondary={detailDivision?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahBlockIcon
                  style={{
                    fill: "#f4f4f4",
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
                  secondary={detailDivision?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon
                  style={{
                    fill: "#f4f4f4",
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
                  secondary={detailReportOfficial?.block?.code || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarOrangeIcon
                  style={{
                    fill: "#f4f4f4",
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
                  secondary={(detailReportOfficial?.date === null || !detailReportOfficial?.date) ? '-' : `${getDateTimeWithMonths(detailReportOfficial?.date)}`}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <SPHIcon
                  style={{
                    fill: "#f4f4f4",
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
                  primary="Kategori"
                  secondary={detailReportOfficial?.category || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <SPHIcon
                  style={{
                    fill: "#f4f4f4",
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
                  secondary={detailReportOfficial?.subActivity?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PersonResponsibleIcon
                  style={{
                    fill: "#f4f4f4",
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
                  primary="User"
                  secondary={detailReportOfficial?.user?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3} />
        </Grid>
        <Grid container spacing={0}>
          <Grid item xs={12} md={6}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <SPHIcon
                  style={{
                    fill: "#f4f4f4",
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
                  primary="Deskripsi"
                  // @ts-ignore
                  secondary={(!readMore && detailReportOfficial) && detailReportOfficial?.description?.length > 300 ? detailReportOfficial?.description?.slice(0, 300)?.concat('...') : detailReportOfficial?.description || '-'}
                />
                {//@ts-ignore
                  detailReportOfficial?.description?.length > 300 &&
                  <small style={{ cursor: 'pointer' }} onClick={() => { setReadMore(!readMore) }}>{!readMore ? 'Lihat Selengkapnya' : 'Sembunyikan'}</small>
                }
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3} />
          <Grid item xs={12} md={3} />
        </Grid>
      </Paper>
    </React.Fragment >
  )
}


interface DropdownOptionsProps extends ComponentProps {
  data: officialReportAttachments
  selectRow: (row: officialReportAttachments | null) => void
  openDialogDelete: (open: boolean) => void
  openImage: (open: boolean) => void
  openDialogDownload: (open: boolean) => void
}

const DropdownOptions: React.FC<DropdownOptionsProps> = ({ dispatch, db, data, ...props }) => {
  const statusNetwork = networkStatus()

  const q = props.router.query as { divisionId: string, id: string }
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
    props.selectRow(data)
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const [openNet, setOpenNet] = useState(false)
  const open = Boolean(anchorEl);
  const id = open ? data?.id : undefined
  const currentUserId = db?.user?.currentUser?.data?.id
  const detailReportOfficial = useSelector((state: RootState) => state.ePlantation?.officialReport?.officialReportDetail?.data)

  return (
    <React.Fragment>
      <IconButton
        sx={{
          borderRadius: '2px',
        }}
        aria-describedby={id}
        onClick={handleClick}
      >
        <MoreHorizIcon style={{ color: '#0f0f0f' }} />
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuList className={'p-2'}>
          {(data?.mime === "application/pdf" || data?.type === "Gambar") &&
            <MenuItem>
              <ListItemIcon>
                <VisibilityIcon fontSize={'small'} />
              </ListItemIcon>
              {data?.type === "Dokumen" ? (data?.mime === "application/pdf") &&
                <Link href={data?.dir} sx={{ textDecoration: "none" }} target="_blank" onClick={() => {
                  handleClose()
                }}>Lihat Lampiran</Link>
                :
                <Typography variant={'inherit'}
                  onClick={() => {
                    if (data?.type === "Gambar") {
                      if (statusNetwork === 'Offline') {
                        setOpenNet(true)
                      } else {
                        props?.openImage(true)
                      }
                    }
                    handleClose()
                  }}
                >Lihat Lampiran</Typography>
              }
            </MenuItem>
          }
          {(currentUserId === detailReportOfficial?.user?.id) &&
            <MenuItem onClick={async () => {
              if (statusNetwork === 'Offline') {
                setOpenNet(true)
              } else {
                props.openDialogDelete(true!)
              }
            }
            }>
              <ListItemIcon>
                <DeleteOutlineOutlinedIcon fontSize={'small'} />
              </ListItemIcon>
              <Typography variant={'inherit'}>Hapus Lampiran</Typography>
            </MenuItem>
          }
          <MenuItem onClick={() => {
            if (statusNetwork === 'Offline') {
              setOpenNet(true)
            } else {
              // @ts-ignore
              props.openDialogDownload(true)!
            }
          }}>
            <ListItemIcon>
              <FileDownloadIcon fontSize={'small'} />
            </ListItemIcon>
            <Typography variant={'inherit'}>Unduh Laporan</Typography>
          </MenuItem>
        </MenuList>
      </Popover>
      {statusNetwork === 'Offline'}
      <ConfirmationDialog
        disableOuterClick
        open={openNet}
        title={'Periksa internet atau server anda'}
        variant={'error'}
        onClickOuterDialog={() => setOpenNet(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setOpenNet(false)
          }
        }}
      />
    </React.Fragment>
  )
}
const VideoAttached: React.FC<ComponentProps> = props => {
  const dataDetail = props.db?.ePlantation?.officialReport?.officialReportDetail?.data
  return (
    <div className={'p-4 md:p-0'}>
      <div className={'flex'}>
        <Typography className={'flex-grow'} variant={'h3'} component={'h2'}>{'Lampiran Video'}</Typography>
      </div>
      <div className="mt-2 mb-2">
        <Grid container spacing={4} direction={'row'}>
          {/* @ts-ignore */}
          {dataDetail?.metaLink && dataDetail?.metaLink?.map((e, index) => {
            return (
              <Grid key={index} item xs={12} sm={6} md={4} sx={{ display: 'table' }}>
                <Card sx={{ display: 'table-cell' }}>
                  <CardContent>
                    <Grid container spacing={1} direction={'row'}>
                      <Grid key={index} item xs={12} sm={6} md={4}>
                        <Box sx={{ pt: 0.5 }}>
                          <img src={e?.images ? e?.images[0] : e?.favicons ? e?.favicons[0] : ''} />
                          {/* <Skeleton variant="rectangular" height={118} /> */}
                        </Box>
                      </Grid>
                      <Grid key={index} item xs={12} sm={12} md={8}>
                        <Box sx={{ pt: 0.5 }}>
                          {/* <Typography gutterBottom variant="h3">
                              {e?.siteName}
                            </Typography> */}
                          <Typography gutterBottom variant="body2">
                            <Link href={e?.url} target="_blank" sx={{ textDecoration: 'none' }}>
                              {e?.title ? e?.title?.length > 95 ? e?.title?.slice(0, 95)?.concat("...") : e?.title : e?.url}
                            </Link>
                          </Typography>
                          {/* <Typography gutterBottom variant="caption">
                              {e?.description}
                            </Typography> */}
                          {/* <Skeleton width="60%" />
                        <Skeleton />
                        <Skeleton />
                        <Skeleton />
                      <Skeleton /> */}
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* <Box sx={{ pt: 0.5 }}>
                    <Skeleton variant="rectangular" height={118} />
                  </Box> */}
              </Grid>
            )
          })}
        </Grid>
      </div>
    </div>
  )
}

const DocumentAttached: React.FC<ComponentProps> = props => {
  const context = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
  const refreshTable = useRefreshTable(OfficialReportTableContext)
  const q = props.router.query as { divisionId: string, officialReportId: string, year: string, month: string }
  const dataDetail = props.db?.ePlantation?.officialReport?.officialReportDetail?.data
  const numImage = dataDetail?.officialReportAttachments?.filter((e) => e.type?.toLowerCase() === 'gambar')?.length
  const numDoc = dataDetail?.officialReportAttachments?.reduce((total, x) => (x?.type?.toLowerCase() === 'dokumen' ? total + 1 : total), 0)
  const [selectedRow, selectRow] = useState<any | null>(null)
  const [edit, openDialogEdit] = useState(false)
  const [del, openDialogDelete] = useState(false)
  const [image, openImage] = useState(false)
  const [dowload, openDialogDownload] = useState(false)
  const [typeFile, setTypeFile] = useState('')
  const error = props.db.ePlantation.officialReport?.deleteFileStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)



  function bytesToSize(bytes: any) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return 'n/a'
    const i = (Math.floor(Math.log(bytes) / Math.log(1024)))
    if (i === 0) return `${bytes} ${sizes[i]})`
    return `${(bytes / (1024 ** i)).toFixed(1)} ${sizes[i]}`
  }

  function numDocImage(num: number, type: "Gambar" | "Dokumen") {
    const arr = []
    if (num !== undefined) {
      for (let i = 0; i < num; i++) {
        const tempObj = {
          type: `${type} ${i + 1}`
        }
        arr.push(tempObj)
      }
      return arr
    }
  }

  const handleDetail = async () => {
    const r = await props.dispatch?.ePlantation?.officialReport?.getOfficialReportDetail({ id: q?.officialReportId })?.unwrap()
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.officialReport.clearStateExportReportFile()
    }
  }, [])

  return (
    <>
      <div className={'p-4 md:p-0'}>
        <div className={'flex'}>
          <Typography className={'flex-grow'} variant={'h3'} component={'h2'}>{'Lampiran Dokumen'}</Typography>
        </div>
        <div className="{md:flex-row md:mt-4 sm:mt-4 sm:flex-column}">
          <Grid container spacing={2} direction={'row'}>
            {
              dataDetail?.officialReportAttachments && dataDetail?.officialReportAttachments?.map((e, index) => {
                return (
                  <Grid item xs={12} sm={12} md={3} key={index} style={{ width: '100%', border: '1px solid #F0B10D', borderRadius: '15px', margin: '15px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: "-10px" }}>
                      <div style={{ margin: '10px 0px' }}>
                        {
                          e?.type === 'Dokumen' &&
                          <ListItemAvatar>
                            <DocumentAttachedIcon sx={{ fontSize: '80px' }} />
                          </ListItemAvatar>
                        }
                        {
                          e?.type === 'Gambar' &&
                          <ListItemAvatar>
                            <ImagePurpleIcon sx={{ fontSize: '80px' }} />
                          </ListItemAvatar>
                        }
                      </div>
                      <div style={{ margin: '-5px 10px 0px 0px' }}>
                        <DropdownOptions
                          data={e}
                          {...props}
                          selectRow={selectRow}
                          openDialogDelete={openDialogDelete}
                          openDialogDownload={openDialogDownload}
                          openImage={openImage}
                        />

                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', margin: "0px 20px 10px 3px" }}>
                      <Typography variant={'subtitle2'}>
                        {
                          e?.type === 'Gambar' &&
                          <b>{`${e?.name}`}</b>
                        }
                        {
                          e?.type === 'Dokumen' &&
                          <b>{`${e?.name}`}</b>
                        }
                      </Typography>
                      <Typography variant={'subtitle2'} sx={{ whiteSpace: 'nowrap' }}>
                        <b>{`${bytesToSize(e?.size)}`}</b>
                      </Typography>
                    </div>
                  </Grid>
                )
              })
            }
          </Grid>
        </div>
      </div>
      <Viewer
        {...props}
        visible={image}
        callback={() => { openImage(false) }}
        images={[{ src: selectedRow?.dir }]}
      />

      {
        <ConfirmationDialog
          open={dowload}
          onClickOuterDialog={() => openDialogDownload(true)}
          title={'Anda yakin akan mengekspor Lampiran Data ?'}
          message={`Data Lampiran akan diekspor`}
          variant={'warning'}
          primaryButtonProps={{
            label: 'Download',
            onClick: async () => {
              try {
                await props.dispatch.ePlantation.officialReport.exportOfficialReportFile({ id: selectedRow?.id! }).unwrap()
                openDialogDownload(false)
              } catch (e) {
                openDialogDelete(false)
              }
            }
          }}
          secondaryButtonProps={{
            label: 'Batal',
            onClick: () => {
              openDialogDownload(false)
              props.dispatch.ePlantation.officialReport.clearStateExportReportFile()
            }
          }}
        />

      }
      <ConfirmationDialog
        disableOuterClick
        open={del}
        title={'Anda yakin ingin menghapus data Lampiran?'}
        message={'Menghapus Lampiran akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => openDialogDelete(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.officialReport.deleteFile({ id: selectedRow?.id! }).unwrap()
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
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Lampiran berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            handleDetail()
            openCloseDeleteSuccess[1](false)
          }
        }}
      />
    </>
  )

}

const DetailOfficialReport: React.FC<ComponentProps> = props => {
  const dataDetail = props.db?.ePlantation?.officialReport?.officialReportDetail?.data
  const [state, updateContext] = React.useState<TableState<OfficialReportType, Partial<OfficialReportPagingParams>>>({ refreshKey: 0 })
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    OfficialReport: {
      OfficialReportRead: useAccessValue(roleModules, Access.OFFICIAL_REPORT_READ),
    },
  }
  useEffect(() => {
    if (access?.OfficialReport?.OfficialReportRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.OfficialReport?.OfficialReportRead])
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <Container maxWidth={false}>
      <OfficialReportTableContext.Provider value={{ state, updateContext }}>
        <OfficialReportTabelScreen {...props} />
        {
          dataDetail?.officialReportAttachments && dataDetail?.officialReportAttachments?.length > 0 &&
          <DocumentAttached {...props} />
        }
        {
          //@ts-ignore
          dataDetail?.videos && JSON.parse(dataDetail?.videos || '')?.length > 0 &&
          <VideoAttached {...props} />
        }
      </OfficialReportTableContext.Provider>
    </Container>
  )
}

export default DetailOfficialReport
const images = [
  {
    src:
      "https://infeng.github.io/react-viewer/59111ff2c38954887bc313887fe76e27.jpg"
  },
  {
    src:
      "https://infeng.github.io/react-viewer/bbbc41dac417d9fb4b275223a6a6d3e8.jpg"
  }
];