import React, { useState, useContext } from 'react'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import { ComponentProps } from '@app/model/ComponentProps'
import { BKMCreateEditStateContextType, BKMCreateEditContext } from '@app/presentation/screens/app/harvest/bkm/create-edit/context'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CreateOrEditWorkForce from '../_components/search-bkm/edit-added-bkm'
import { EmployeeBKM } from '@app/model/Bkm'
import routes from '@app/presentation/Routes';
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
}))

interface payloadBkmEmployee {
  userId?: string
  supervisionId?: string
  workStatusId?: string
  blockId?: string
  workResultHa?: number
  hkAmount?: number
}

const CreateEditBKMWorkFoce: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Karyawan
      </Button>
      <CreateOrEditWorkForce
        {...props}
        openCloseState={openCloseState}
        callback={() => {
          // @ts-ignore
        }}
      />
    </>
  )
}

const WorkForceTable: React.FC<ComponentProps> = ({ ...props }) => {
  const statusNetwork = networkStatus()

  const classes = useStyles()
  const q = props.router.query as { divisionId: string, dateBkm: string, idBkm: string }
  const { state, setState } = useContext<BKMCreateEditStateContextType>(BKMCreateEditContext)
  const blockListData = props.db?.ePlantation?.block?.blocksList.data
  const supervisionListData = props.db?.ePlantation?.master?.getSupervisions?.data
  const workStatusListData = props.db?.ePlantation?.master?.getWorkStatus?.data
  const employeeListData = props.db?.ePlantation?.employee?.employeesList.data
  const delItemStep2FormValues = (blockId: string, userId: string) => setState({
    ...state,
    stepIndex: 1,
    step2FormValues: state.step2FormValues.filter((item: any) => (item.blockId !== blockId) || (item.userId !== userId))
  })

  const payloadBkmEmployee = state.step2FormValues.map((e: EmployeeBKM) => {
    const tempPayload: payloadBkmEmployee = {}
    tempPayload.userId = e?.userId
    tempPayload.blockId = e?.blockId
    tempPayload.supervisionId = e?.supervisionId
    tempPayload.hkAmount = e?.hkAmount
    tempPayload.workResultHa = e?.workResultHa
    tempPayload.workStatusId = e?.workStatus
    return tempPayload
  })
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = () => {
    const [month, day, year] = q.dateBkm?.split("\/")
    const dateBkm = `${year}-${month}-${day}`
    const payload = {
      divisionId: state?.step1FormValues?.divisionId,
      foremanId: state?.step1FormValues?.foremanId,
      date: dateBkm,
      bkmEmployee: payloadBkmEmployee
    }
    try {
      setTimeout(async () => {
        const r = q?.idBkm ? await props.dispatch.ePlantation.bkm.updateBkm({ ...payload, id: q?.idBkm }).unwrap() : await props.dispatch.ePlantation.bkm.createBkm(payload).unwrap()
        setSuccess(true)
      }, 2000)
      props.router.push(`${routes.bkm}/${q?.divisionId}/?dateBkm=${q.dateBkm}`)
    } catch (e) {
      setError(false)
    }
  }

  return (
    <>
      <div className={'flex flex-row-reverse mb-4'}>
        <CreateEditBKMWorkFoce {...props} />
      </div>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
          <TableHead sx={{ backgroundColor: '#E5E5E5', color: '#000' }}>
            <TableRow>
              <TableCell className={classes.th} rowSpan={2}>NIP</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Nama</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Peran</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Supervisi</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Status Kerja</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Tahun Tanam</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Luas Blok</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Hasil Kerja (Ha)</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Jumlah HK</TableCell>
              <TableCell className={classes.th} rowSpan={2}>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {state.step2FormValues.length > 0 ?
              state.step2FormValues.map((row: EmployeeBKM, i: string | number) => {
                return (
                  <TableRow
                    key={row.userId + `${i}`}
                    sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                  >
                    <TableCell className={classes.td}>
                      {employeeListData?.filter((r) => r?.id === row?.userId).map((e) => e.nip).join('').toString()}
                    </TableCell>
                    <TableCell className={classes.td}>
                      {employeeListData?.filter((r) => r?.id === row?.userId).map((e) => e.name).join('').toString()}
                    </TableCell>
                    <TableCell className={classes.td}>{
                      employeeListData?.filter((r) => (r?.role?.id === row?.role) && (r?.id === row?.userId)).map((e) => e.role?.name)
                    }</TableCell>
                    <TableCell className={classes.td}>{
                      supervisionListData?.filter((r) => (r?.id === row?.supervisionId)).map((e) => e.name).join('').toString()
                    }</TableCell>
                    <TableCell className={classes.td}>
                      {workStatusListData?.filter((r) => (r.id === row?.workStatus)).map((e) => e.name).join('')}
                    </TableCell >
                    <TableCell className={classes.td}>
                      {blockListData?.filter((r) => (r.id === row?.blockId)).map((e) => e.code).join('').toString()}
                    </TableCell>
                    <TableCell className={classes.td}>
                      {blockListData?.filter((r) => (r.id === row?.blockId)).map((e) => e.plantingYear).join(', ').toString()}
                    </TableCell>
                    <TableCell className={classes.td}>
                      {blockListData?.filter((r) => (r.id === row?.blockId)).map((e) => e.blockArea).join(', ').toString()}
                    </TableCell>
                    <TableCell className={classes.td}>{row?.workResultHa || '-'}</TableCell>
                    <TableCell className={classes.td}>
                      {row?.hkAmount || '-'}
                    </TableCell>
                    <TableCell className={classes.td}>
                      {
                        <IconButton onClick={() => delItemStep2FormValues(row?.blockId || "", row?.userId || "")}>
                          <DeleteOutlineOutlinedIcon />
                        </IconButton>
                      }
                    </TableCell>
                  </TableRow >
                )
              }
              )
              :
              <TableRow>
                <TableCell className={classes.td} colSpan={14}>
                  <div className="my-8">
                    <b>Anda belum melakukan BKM</b>
                  </div>
                </TableCell>
              </TableRow>
            }
          </TableBody >
        </Table >
      </TableContainer >
      <div className="mx-24 mb-24">
        <Grid container spacing={3} sx={{ pt: 3 }}>
          <Grid item xs={12} md={6}>
            <Button variant="contained" color="secondary" sx={{ width: '100%' }} onClick={() => setState({
              ...state,
              stepIndex: 0
            })} >Sebelumnya</Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Button variant="contained" color="primary" type='submit' sx={{ width: '100%' }} onClick={() => {
              handleSubmit()
            }}>Simpan</Button>
          </Grid>
        </Grid>
        {statusNetwork === 'Offline' ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            message={statusNetwork === 'Offline' ? "" : 'BKM dengan tanggal tersebut sudah terpakai'}
            onClickOuterDialog={() => setError(false)}
          />
          :
          <ConfirmationDialog
            open={error}
            title={'Error'}
            message={'BKM dengan tanggal tersebut sudah terpakai'}
            onClickOuterDialog={() => setError(false)}
          />
        }
        <ConfirmationDialog
          open={success}
          title={'Berhasil!'}
          variant={'success'}
          onClickOuterDialog={() => setSuccess(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setSuccess(false)
            }
          }}
        />
      </div>
    </>
  )



}

const BKMWorkForce: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false}>
      <Box >
        <WorkForceTable {...props} />
      </Box>

    </Container>
  )
}


export default BKMWorkForce
