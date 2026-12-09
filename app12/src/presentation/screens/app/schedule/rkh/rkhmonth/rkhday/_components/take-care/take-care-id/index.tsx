import { ComponentProps } from '@app/model/ComponentProps'
import { useSelector } from 'react-redux'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { TableState } from '@domain/utils/hooks/material-table'
import { HTTPErrorType } from '@app/model/ResponseType'
import CreateOrEditRKHTakeCareDialog from '@presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/take-care/_components/create-or-edit-rkh-rawat-dialog'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import LoadingButton from '@mui/lab/LoadingButton'
import IconButton from '@mui/material/IconButton'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import * as _ from 'lodash'
import { useRouter } from "next/router";
import { fixedIntoThreeNumbers, roleName } from '@app/presentation/utils/data'
import { RkhTakeCarePagingParams, RkhTakeCareType } from '@app/model/RkhTakeCare'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import routes from '@presentation/Routes'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { filterStatus } from '@app/presentation/utils/data'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  labelSummary: {
    paddingRight: 40,
    color: "#9C9C9C",
  },
  rotate: {
    transform: "rotate(180deg)"
  }
}))

const ExportTakeCareCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.rkhTakeCare.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const router = useRouter()
  const dataRouter = router.asPath.split('/')
  const dataId = dataRouter[dataRouter.length - 2] as string
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rkhTakeCare.exportRKHTakeCareCsv({ rkhTakeCareId: dataId }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rkhTakeCare.clearStateExportRKHTakeCareCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap'}
        variant={'contained'}>
        Export .xls
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data RKH Rawat?'}
        message={'Data RKH Rawat akan diekspor dalam format.xls'}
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


const DeleteRkhTakeCare: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const error = props.db.ePlantation.rkhTakeCare.deleteStatus.error as HTTPErrorType
  const router = useRouter()
  const dataRouter = router.asPath.split('/')
  const query = router.query as { divisionId: string, rkhId: string, takeCareId: string, noRKH: string }
  const dataId = dataRouter[dataRouter.length - 2]
  const dataNoRKH = dataRouter[dataRouter.length - 1]
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.rkhTakeCare.clearStateDeleteRKHTakeCare()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.rkhTakeCare.deleteRKHTakeCare({ id: dataId })
      setDialogSuccess(true)
      setOpenDialog(false)
    } catch (e) {
      setOpenDialog(false)
      setDialogError(true)
    }
  }
  return (
    <div>
      <Button variant={'contained'} color={'error'} onClick={() => setOpenDialog(true)}>
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={'Anda yakin ingin menghapus RKH Rawat?'}
        message={'Menghapus RKH Rawat akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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
        title={'RKH Rawat berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            props.router.push(routes.getRKHDaysUrl(query?.divisionId!, query?.rkhId!, dataNoRKH!))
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

const EditRkhTakeCareHeader: React.FC<ComponentProps & { data: RkhTakeCareType }> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const router = useRouter()
  const dataRouter = router.asPath.split('/')
  const dataId = dataRouter[dataRouter.length - 2]
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah Rencana Kerja
      </div>
      <CreateOrEditRKHTakeCareDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        initEditValue={props.data}
        callback={() => {
          props.dispatch.ePlantation.rkhTakeCare.getRKHTakeCareDetail({ id: dataId })
        }}
      />
    </div>
  )
}

const RKHTakeCareCardScreen: React.FC<ComponentProps & { census?: string }> = props => {
  const classes = useStyles()
  const rkhTakeCareDetail = useSelector((state: RootState) => state.ePlantation?.rkhTakeCare?.getRKHTakeCareDetail.data)
  const newLocal = rkhTakeCareDetail?.status
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhManage: useAccessValue(roleModules, Access.RKH_MANAGE),
    },
  }
  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{rkhTakeCareDetail?.block?.division?.organization?.name || '-'}</Typography>
          <div className={'flex-grow'} />
          {access?.schedule?.rkhManage && filterStatus(newLocal) ?
            <>
              <div>
                <DeleteRkhTakeCare {...props} />
              </div>
              <Box mr={1} />
              <Button size="small">
                <EditRkhTakeCareHeader data={rkhTakeCareDetail}  {...props} router={props.router} />
              </Button>
              <Box mr={1} />
            </>
            :
            undefined
          }
          <ExportTakeCareCsvButton {...props} />
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={6}>
            <table>
              <tbody>
                <tr className={"pb-2"}>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Sub Aktivitas</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{rkhTakeCareDetail?.subActivity?.name || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Blok</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{rkhTakeCareDetail?.block?.code || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Tahun Tanam</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{rkhTakeCareDetail?.block?.plantingYear?.join(', ') || '-'}</b></td>
                </tr>
                {/* <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Mandor Rawat</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{roleName(rkhTakeCareDetail?.block?.careForeman) || '-'}</b></td>
                </tr> */}
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Luas Blok</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{rkhTakeCareDetail?.block?.blockArea || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Realisasi Ha s.d Hari Ini</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{fixedIntoThreeNumbers(rkhTakeCareDetail?.realizationToThisDay)}</b></td>
                </tr>
              </tbody>
            </table>
          </Grid>
          <Grid item xs={12} md={2} />
          <Grid item xs={12} md={4}>
            <table>
              <tbody>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Ha Esok hari</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{fixedIntoThreeNumbers(rkhTakeCareDetail?.hectaresTomorrow)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Total Ha</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{fixedIntoThreeNumbers(rkhTakeCareDetail?.totalHa)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Total HK Rencana</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{fixedIntoThreeNumbers(rkhTakeCareDetail?.totalPlanHk)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2"}><p className={classes.labelSummary}>Total HK Realisasi</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2"}><b>{fixedIntoThreeNumbers(rkhTakeCareDetail?.totalHkRealization)}</b></td>
                </tr>
              </tbody>
            </table>
          </Grid>
        </Grid>
      </Paper>
    </>
  )
}

interface RkhToolsScreen extends ComponentProps {
  title?: string
  rkhActivities?: RkhTakeCareType['rkhActivities']
}
const RkhMaterialsTakeCareScreen: React.FC<RkhToolsScreen> = props => {
  const [openCard, setOpenCard] = React.useState(false)
  const classes = useStyles()
  return (
    <div>
      <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap mb-4'}>{props.title}</Typography>
      <TableCard
        style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, background: "#f0f0f0" }}
      >
        <TableCardRow col={3}>
          <Box>
            <Typography variant={'subtitle2'}>Material</Typography>
          </Box>
        </TableCardRow>
        <TableCardRow col={2}>
          <Typography variant={'subtitle2'}>Total Material Rencana</Typography>
          <Typography className={'font-semibold'}>
            {props?.rkhActivities?.material?.totalPlanMaterial || 0}
          </Typography>
        </TableCardRow>
        <TableCardRow col={1} style={{ maxWidth: 20 }}>
          <IconButton onClick={() => setOpenCard(!openCard)}>
            <KeyboardArrowDownIcon className={openCard ? classes.rotate : ""} />
          </IconButton>
        </TableCardRow>
      </TableCard>
      {openCard && props?.rkhActivities?.material?.materials?.map((row, i) => (
        <TableCard
          key={i}
          style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}
        >
          <TableCardRow col={2}>
            <Box>
              <Typography variant={'subtitle2'}>Material</Typography>
              <Typography className={'font-semibold'}>
                {row?.rawMaterial?.name}
              </Typography>
            </Box>
          </TableCardRow>
          <TableCardRow col={1}>
            <Box>
              <Typography variant={'subtitle2'}>Kuantitas</Typography>
              <Typography className={'font-semibold'}>
                {`${row?.qty}`}
              </Typography>
            </Box>
          </TableCardRow>
          <TableCardRow col={1} style={{ maxWidth: 20 }} />
        </TableCard>
      ))}
    </div >
  )
}



const RKHTakeCareDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<RkhTakeCareType, Partial<RkhTakeCarePagingParams>>>({ refreshKey: 0 })
  const { data, loading } = props.db.ePlantation.rkhTakeCare.getRKHTakeCareDetail
  const rkhActivities = data?.rkhActivities
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <Container maxWidth={false}>
      {
        loading ?
          <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
            <CircularIndeterminate />
          </Box>
          :
          <React.Fragment>
            <RKHTakeCareCardScreen {...props} />
            <div>
              <RkhMaterialsTakeCareScreen {...props} rkhActivities={rkhActivities} />
            </div>
          </React.Fragment>
      }
    </Container>
  )
}

export default RKHTakeCareDetailScreen