import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import { TableState } from '@domain/utils/hooks/material-table';
import { WarehouseApproveFormData, WarehouseManagementType, WarehousePagingParams } from '@app/model/WarehouseManagement';
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';
import ListItemAvatar from '@mui/material/ListItemAvatar'
import {
  DivisionAreaIcon,
  YellowFileIcon,
  ThreeBlueBarIcon,
  OrangeClockIcon,
  PersonResponsibleIcon,
  FileBlueIcon,
  MasterIcon,
  OrganizationPurpleIcon,
  BlueBlockIcon,
  DivisionPinkIcon,
  PermintaanIcon,
  CalendarOrangeIcon
} from '@components/icons'
import { Theme } from '@mui/material/styles'
import makeStyles from "@mui/styles/makeStyles";
import { getDateTimeArrayIndo, getDateTimeWithMonths } from '@app/presentation/utils/data';
import Box from '@mui/material/Box'
import ListItemText from "@mui/material/ListItemText"
import Paper from '@mui/material/Paper'
import { DivisionType } from '@app/model/Division';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import CreateOrEditUntilanDialog from '../create-or-edit-untilan';
import WarehouseManagementTableContext from '../../context';
import { useRefreshTable } from '@domain/utils/hooks/material-table'
import routes from '@presentation/Routes'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType';
import EmptyStateModule from '@app/presentation/components/empty-state';
import { useReactToPrint } from 'react-to-print';
import { PrintScreen } from '@presentation/screens/app/request/warehouse-management/_components/print/index'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { AxiosResponse } from 'axios';
import { rupiah } from '@presentation/utils/data'

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  widthAvatar: {
    minWidth: 53,
  }
}))

const AprroveButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [approve, openDialogApprove] = useState(false)
  const q = props.router.query as { divisionId: string, requestId: string, year: string, month: string }
  const db = props.db
  const detail: WarehouseManagementType = db.ePlantation.warehouseManagement?.warehouseManagementDetail?.data
  const openCloseCheckoutError = useState(false)
  const openCloseCheckoutSuccess = useState(false)
  const error: HTTPErrorType = props.db.ePlantation.warehouseManagement.createApprovalStatus?.error
  const refreshTable = useRefreshTable(WarehouseManagementTableContext)
  return (
    <React.Fragment>
      <Button
        className={'ml-2'}
        variant={'outlined'}
        onClick={() => openDialogApprove(true)}
      >
        Keluarkan
      </Button>
      <ConfirmationDialog
        disableOuterClick
        open={approve}
        title={"Anda yakin ingin mengeluarkan barang"}
        message={"Mengeluarkan barang akan mengubah stock barang pada material dan tidak dapat dikembalikan."}
        variant={'error'}
        onClickOuterDialog={() => openDialogApprove(true)}
        primaryButtonProps={{
          label: 'Keluarkan',
          onClick: async () => {
            try {
              const values: WarehouseApproveFormData = {
                managementWarehouseId: detail?.id,
                status: "Dikeluarkan",
                notes: ""
              }
              await props.dispatch.ePlantation.warehouseManagement.createApproval(values).unwrap()
              openDialogApprove(false)
              openCloseCheckoutSuccess[1](true)
            } catch (e) {
              openDialogApprove(false)
              openCloseCheckoutError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            openDialogApprove(false)
          }
        }}
      />
      < ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseCheckoutSuccess[0]}
        title={'Barang berhasil dikeluarkan!'}
        onClickOuterDialog={() => openCloseCheckoutSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: async () => {
            refreshTable()
            openCloseCheckoutSuccess[1](false)
            await props?.dispatch?.ePlantation?.warehouseManagement?.getWarehouseManagementDetail({ id: q?.requestId })?.unwrap()
            // props.router.push(routes.getWarehouseManangementListCardUrl(q?.divisionId, q?.year, q?.month))
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        < ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseCheckoutError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || error?.message || 'Terjadi Kesalahan'}
          onClickOuterDialog={() => openCloseCheckoutError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseCheckoutError[1](false)
            }
          }}
        />
        :
        < ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseCheckoutError[0]}
          title={error?.errorDetail?.title || 'error'}
          message={error?.errorDetail?.message || error?.message || 'Terjadi Kesalahan'}
          onClickOuterDialog={() => openCloseCheckoutError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseCheckoutError[1](false)
            }
          }}
        />
      }
    </React.Fragment>
  )
}

const EditUntilanButton: React.FC<ComponentProps & { data: WarehouseManagementType }> = props => {
  const openCloseState = useState(false)
  const q = props.router.query as { divisioId: string, requestId: string }
  const id = q?.requestId || props.data?.id || ''
  const refreshTable = useRefreshTable(WarehouseManagementTableContext)
  const [open, setOpenDialog] = openCloseState
  const [err, setOpenErr] = useState(false)
  const normMaterial = props.db.ePlantation.baseAndNorm.listNormMaterial.data

  const detailWarehouse = () => {
    props.dispatch.ePlantation.warehouseManagement.getWarehouseManagementDetail({ id: id })?.unwrap()
  }
  const detail: WarehouseManagementType = props?.db.ePlantation.warehouseManagement?.warehouseManagementDetail?.data

  return (
    <div>
      <div onClick={async () => {
        const res: AxiosResponse<RESTAPIResponse<WarehouseManagementType>> = await props.dispatch.ePlantation.warehouseManagement.getWarehouseManagementDetail({ id: q?.requestId }).unwrap()
        const canAddUntilan = normMaterial?.material?.find((r) => res?.data?.response?.material?.id === r?.rawMaterial?.id)
        if (canAddUntilan) {
          setOpenDialog(true)
        } else {
          setOpenErr(true)
        }
      }}>
        {detail?.bpus && detail?.bpus?.length > 0 ? 'Ubah ' : 'Tambah '}Untilan
      </div>
      {
        open === true &&
        <CreateOrEditUntilanDialog
          {...props}
          openCloseState={openCloseState}
          variant={detail?.bpus && detail?.bpus?.length > 0 ? 'update-untilan' : 'add-untilan'}
          isEdit={true}
          isDetail={true}
          initEditValue={props?.data}
          callback={() => {
            refreshTable()
            detailWarehouse()
          }}
        />
      }
      {err &&
        <ConfirmationDialog
          disableOuterClick
          variant={'warning'}
          open={err}
          title={'Material ini belum ada di basis norma material.'}
          message='Tambahkan terlebih dahulu untuk dapat mengisi untilan'
          onClickOuterDialog={() => setOpenErr(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setOpenErr(false)
            }
          }}
        />
      }
    </div>
  )
}

const WarehouseManagementDetailCard: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const db = props.db
  const detailDivision: DivisionType = db.ePlantation.division?.divisionDetail?.data
  const detail: WarehouseManagementType = db.ePlantation.warehouseManagement?.warehouseManagementDetail?.data
  const [readMore, setReadMore] = useState(false)
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    // @ts-ignore
    content: () => componentRef.current,
  });
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    warehouse: {
      warehouseManage: useAccessValue(roleModules, Access.WAREHOUSE_MANAGE),
    },
  }
  return (
    <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
      <div style={{ display: "none" }}>
        <PrintScreen ref={componentRef} {...props} />
      </div>
      <div className={'flex-col md:flex-row flex'}>
        <Typography className={'flex-grow'} variant={'h3'} component={'h2'}>{detail?.requestNumber || '-'}</Typography>
        <div className='flex-grow' />
        {//@ts-ignore
          access?.warehouse?.warehouseManage && detail && (detail?.status !== 'Dikeluarkan') && (detail?.material?.type === 'Pupuk') &&
          <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
            <EditUntilanButton
              data={detail}
              {...props}
            />
          </Button>
        }
        <Box mr={1} />
        {access?.warehouse?.warehouseManage && detail && detail?.status !== 'Dikeluarkan' &&
          < AprroveButton {...props} />
        }
      </div>
      <Grid container spacing={0} mt={2}>
        <Grid item xs={12} md={3}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <PermintaanIcon
                style={{ width: 40, height: 40 }}
              />
            </ListItemAvatar>
            <Box>
              <ListItemText
                primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Permintaan"
                secondary={detail?.request?.name || '-'}
              />
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} md={3}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <CalendarOrangeIcon
                style={{ width: 40, height: 40 }}
              />
            </ListItemAvatar>
            <Box>
              <ListItemText
                primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Tanggal"
                secondary={(detail?.date === null || detail?.date === undefined) ? '-' : getDateTimeWithMonths(detail?.date)}
              />
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} md={3}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <OrganizationPurpleIcon
                style={{ width: 40, height: 40 }}
              />
            </ListItemAvatar>
            <Box>
              <ListItemText
                primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Organisasi"
                secondary={detailDivision?.organization?.name || '-'}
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
                secondary={detailDivision?.name || '-'}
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
                secondary={detail?.request?.blocks || '-'}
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
                primary="Kuantitas"
                secondary={detail?.request?.name === "Uang Tunai" ? rupiah.format(detail?.request?.qty || 0) : detail?.request?.qty || 0}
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
                secondary={detail?.request?.type || '-'}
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
                secondary={'Rawat Gawangan' || '-'}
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
                secondary={detail?.user?.name || '-'}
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
                secondary={detail?.status === "Menunggu Persetujuan" ? "Menunggu Dikeluarkan" : detail?.status || '-'}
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
                primary="Tujuan Permintaan"
                //@ts-ignore
                secondary={(!readMore && detail) && detail?.request?.purpose?.length > 300 ? detail?.request?.purpose?.slice(0, 300)?.concat('...') : detail?.request?.purpose || '-'}
              />
              {//@ts-ignore
                (detail?.request?.purpose?.length > 300) &&
                <small style={{ cursor: 'pointer' }} onClick={() => { setReadMore(!readMore) }}>{!readMore ? 'Lihat Selengkapnya' : 'Sembunyikan'}</small>
              }
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} md={3}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <YellowFileIcon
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
                primary="Nota Pengeluaran Barang"
              // secondary={detail?.notes || '-'}
              />
              {detail?.status === "Dikeluarkan" &&
                <div style={{ marginTop: "-4px", color: '#1E73C8', cursor: "pointer" }}>
                  <small onClick={handlePrint}>Unduh NPB</small>
                </div>
              }
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  )
}


const RequestHistories: React.FC<ComponentProps> = props => {
  const myRequestDetail = props?.db?.ePlantation?.warehouseManagement?.warehouseManagementDetail?.data?.request?.requestHistories
  return (
    <Box>
      {
        myRequestDetail?.map((r, index) => {
          const dates = getDateTimeArrayIndo(r?.date!)[1]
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
                <div className={'flex-grow'} />
                <Typography variant={'subtitle2'}>Pengguna</Typography>
                <Typography
                  className={'font-semibold no-underline'}
                >
                  {/* @ts-ignore */}
                  {r?.user?.name || '-'}
                </Typography>
              </TableCardRow>
            </TableCard>
          )

        })
      }
    </Box>
  )
}

const BPUS: React.FC<ComponentProps> = props => {
  const bpusDetail = props?.db?.ePlantation?.warehouseManagement?.warehouseManagementDetail?.data
  return (
    <Box>
      {
        bpusDetail?.bpus && bpusDetail?.bpus?.length > 0 ?

          bpusDetail?.bpus?.map((r, index) => {
            return (
              <TableCard key={`${index}`}
                style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 15 }}
              >
                <TableCardRow col={2.4}>
                  <Typography variant={'subtitle2'}>Blok</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {r?.block?.code || '-'}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2.4}>
                  <Typography variant={'subtitle2'}>Jenis Pupuk</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {bpusDetail?.materialType || '-'}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2.4}>
                  <div className={'flex-grow'} />
                  <Typography variant={'subtitle2'}>Kg/Pokok</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {r?.kgPerPokok || 0}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2.4}>
                  <div className={'flex-grow'} />
                  <Typography variant={'subtitle2'}>Tonase</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {r?.tonnage || 0}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2.4}>
                  <div className={'flex-grow'} />
                  <Typography variant={'subtitle2'}>Kg/Until</Typography>
                  <Typography
                    className={'font-semibold no-underline'}
                  >
                    {r?.kgPerUntil || 0}
                  </Typography>
                </TableCardRow>
              </TableCard>
            )

          })
          :
          <EmptyStateModule orgName="BPU" moduleName="" {...props} />
      }
    </Box>
  )
}

const WarehouseManagementTabs: React.FC<ComponentProps> = props => {
  const detail = props?.db?.ePlantation?.warehouseManagement?.warehouseManagementDetail?.data

  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <React.Fragment>
      <Tabs value={value} onChange={handleChange} className={'my-6'}>
        <Tab label="Riwayat Permintaan" sx={{ fontSize: '16px' }} {...a11yProps(0)} />
        {detail?.material?.type === "Pupuk" &&
          <Tab label="BPU" sx={{ fontSize: '16px' }} {...a11yProps(1)} />
        }
      </Tabs>
      <TabPanel value={value} index={0}>
        <RequestHistories {...props} />
      </TabPanel>
      {detail?.material?.type === "Pupuk" &&
        <TabPanel value={value} index={1}>
          <BPUS {...props} />
        </TabPanel>
      }
    </React.Fragment>
  )
}


const WarehouseManagementDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<WarehouseManagementType, Partial<WarehousePagingParams>>>({ refreshKey: 0 })
  const q = props.router.query as { id: string }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    warehouse: {
      warehouseRead: useAccessValue(roleModules, Access.WAREHOUSE_READ),
    },
  }
  useEffect(() => {
    if (access?.warehouse?.warehouseRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.warehouse?.warehouseRead])
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <Container maxWidth={false}>
      <WarehouseManagementTableContext.Provider value={{ state, updateContext }}>
        <WarehouseManagementDetailCard {...props} />
        <WarehouseManagementTabs {...props} />
      </WarehouseManagementTableContext.Provider>
    </Container>
  )
}

export default WarehouseManagementDetailScreen

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}


