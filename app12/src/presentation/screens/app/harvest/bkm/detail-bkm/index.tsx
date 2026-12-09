import { ComponentProps } from "@app/model/ComponentProps";
import TableContainer from '@mui/material/TableContainer';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from "@mui/material/Typography";
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import React from 'react'
import Table from '@mui/material/Table';
import makeStyles from "@mui/styles/makeStyles";
import { Theme } from "@mui/material/styles";
import routes from "@app/presentation/Routes";
import { getDateTimeArrayIndo } from "@app/presentation/utils/data";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import _ from 'lodash'

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, textAlign: 'center', borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" },
  th: { borderWidth: 0.5, textAlign: 'center', borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" }
}))

const ToolbarDetail: React.FC<ComponentProps> = props => {
  const q = props.router.query as ({ divisionId: string, id: string })
  const data = props.db.ePlantation.bkm.bkmDetail?.data
  const dateBkm = getDateTimeArrayIndo(_.toString(data?.date))
  const bkmDate = _.toString(data?.date).split('-')
  const dateInBkm = bkmDate[2]?.split('').splice(0, 2).join('')
  const bkmToDate = `${bkmDate[1]}/${dateInBkm}/${bkmDate[0]}`
  const detail = data?.bkmEmployees?.length ? data.bkmEmployees : []
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      {/* @ts-ignore */}
      <Typography variant={'h3'} component={'h2'} className={'whitespace-nowrap'}>{`${data?.foreman?.name} - ${data?.foreman?.nip} - ${data?.foreman?.role?.name}`}</Typography>
      <div className={'flex-grow'} />
      <Button onClick={() => props.router.push(`${routes.bkm}/${q?.divisionId}/create-edit/${q?.id}/?dateBkm=${bkmToDate}`)}>
        {'Ubah BKM'}
      </Button>
    </Box>
  )
}

const DetailScreen: React.FC<ComponentProps> = props => {
  const dataBkm = props.db.ePlantation.bkm.bkmDetail?.data?.bkmEmployees
  const data = props.db.ePlantation.bkm.bkmDetail?.data
  const classes = useStyles()
  const q = props.router.query as { divisionId: string, id: string }
  const [error, setError] = React.useState(false)
  return (
    <Container maxWidth={false} sx={{ marginTop: 5, display: "grid" }}>
      <ToolbarDetail {...props} />

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
          <TableHead>
            <TableRow sx={{ background: "#E5E5E5" }}>
              <TableCell className={classes.th}>NIP</TableCell>
              <TableCell className={classes.th}>Nama</TableCell>
              <TableCell className={classes.th}>Peran</TableCell>
              <TableCell className={classes.th}>Supervisi</TableCell>
              <TableCell className={classes.th}>Status Kerja</TableCell>
              <TableCell className={classes.th}>Blok</TableCell>
              <TableCell className={classes.th}>Tahun Tanam</TableCell>
              <TableCell className={classes.th}>Luas Blok</TableCell>
              <TableCell className={classes.th}>Hasil Kerja (Ha)</TableCell>
              <TableCell className={classes.th}>Jumlah HK</TableCell>
              <TableCell className={classes.th}>Keterangan</TableCell>
              <TableCell className={classes.th}>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {
              dataBkm?.map((row: any) => (
                <TableRow
                  key={row?.id}
                  sx={{ borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: row?.absent ? '#FFF' : '#F4DEE3' }}
                >
                  <TableCell className={classes.td} >{row?.user?.nip || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.user?.name || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.role?.name || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.supervision?.name || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.workStatus?.name || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.block?.code || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.block?.plantingYear.join(', ') || '-'}</TableCell>
                  <TableCell className={classes.td} >{row?.block?.blockArea || 0}</TableCell>
                  <TableCell className={classes.td} >{row?.workResultHa || 0}</TableCell>
                  <TableCell className={classes.td} >{row?.hkAmount || 0}</TableCell>
                  <TableCell className={classes.td} >{row?.absent ? 'Absen' : 'Tidak Absen' || '-'}</TableCell>
                  <TableCell className={classes.td}>{
                    <button value={row.id}
                      type="button" onClick={async () => {
                        try {
                          await props.dispatch.ePlantation.bkm.deleteEmployeeBkm({ id: row?.id as string }).unwrap().then(async () => {
                            await props.dispatch.ePlantation.bkm.getBkmDetail({ id: q?.id as string })
                          })
                        } catch (e) {
                          setError(false)
                        }
                      }}>
                      <DeleteOutlineOutlined />
                    </button>
                  }</TableCell>
                </TableRow >
              ))
            }
          </TableBody >
        </Table >
      </TableContainer >
    </Container >
  )
}
export default DetailScreen