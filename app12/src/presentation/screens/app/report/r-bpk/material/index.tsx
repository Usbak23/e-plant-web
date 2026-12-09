import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect } from 'react'
import EmptyStateModule from '@app/presentation/components/empty-state'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { withRouter } from 'next/router'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import { fixedTwoNum, getDateTimeWithMonths } from '@app/presentation/utils/data'
import * as _ from 'lodash'
import theme from '@app/presentation/utils/theme'

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
}))

const BPKTableMaterial: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props.router?.query as { date: string, organizationId: string, divisionId: string, year: string, month: string, blockId: string, subActivityId: string }
  const bpkDetailMaterial = props.db.ePlantation.dashboard.bpkTableDetail?.data
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const detailBlock = props.db.ePlantation.block.blockDetail?.data
  const codeBlock = _.isUndefined(detailBlock?.code) ? 'Material' : detailBlock?.code
  async function getTableDetailBPKMaterial() {
    await props.dispatch.ePlantation.dashboard.getDasboardBpkDetail({
      // blockId: q?.blockId,
      organizationId: q?.organizationId,
      divisionId: q?.divisionId,
      subActivityId: q?.subActivityId,
      year: q?.year,
      month: q?.month,
      // date: dateBPK
    })
  }

  async function getDataDetailBlock() {
    await props.dispatch.ePlantation.block?.getBlockDetail({ id: q?.blockId })
  }

  useEffect(() => {
    if (q?.year && q?.month && q?.divisionId && q?.organizationId && q?.subActivityId) {
      getTableDetailBPKMaterial()
    }
  }, [q?.year && q?.month && q?.divisionId && q?.organizationId && q?.subActivityId])

  useEffect(() => {
    if (q?.blockId) {
      getDataDetailBlock()
    }
  }, [q?.blockId])

  return (
    <Container maxWidth={false}>
      {/* <Typography variant={"h1"}>{bpkDetailMaterial?.length > 0 ? `${bpkDetailMaterial[0]?.blockCode} - ${getDateTimeWithMonths(q?.date)}` : `${codeBlock} - ${getDateTimeWithMonths(q?.date)}`}</Typography> */}
      <div className='mt-3'>
        <Paper className={'mx-0 my-10 p-8'} elevation={1} sx={{ backgroundColor: '#fff', margin: 0 }}>
          <Grid container spacing={0}>
            <Grid item xs={12} md={2}>
              <Box p={1} display="flex" alignItems="flex-start">
                <div>
                  <Typography variant="subtitle2" >Organisasi</Typography>
                  <Typography variant="subtitle1" fontWeight='bold' color={'#F0B10D'}>{bpkDetailMaterial?.header?.organization || '-'}</Typography>
                </div>
              </Box>
            </Grid>
            <Grid item xs={12} md={2}>
              <Box p={1} display="flex" alignItems="flex-start">
                <div>
                  <Typography variant="subtitle2">Divisi</Typography>
                  <Typography variant="subtitle2" fontWeight='bold' color={'#F0B10D'}>{bpkDetailMaterial?.header?.division || '-'}</Typography>
                </div>
              </Box>
            </Grid>
            <Grid item xs={12} md={2}>
              <Box p={1} display="flex" alignItems="flex-start">
                <div>
                  <Typography variant="subtitle2" >Tahun</Typography>
                  <Typography variant="subtitle2" fontWeight='bold' color={'#F0B10D'}>{bpkDetailMaterial?.header?.year || '-'}</Typography>
                </div>
              </Box>
            </Grid>
            <Grid item xs={12} md={2}>
              <Box p={1} display="flex" alignItems="flex-start">
                <div>
                  <Typography variant="subtitle2" >Bulan</Typography>
                  <Typography variant="subtitle2" fontWeight='bold' color={'#F0B10D'}>{bpkDetailMaterial?.header?.month || '-'}</Typography>
                </div>
              </Box>
            </Grid>
            <Grid item xs={12} md={2}>
              <Box p={1} display="flex" alignItems="flex-start">
                <div>
                  <Typography variant="subtitle2" >Sub-Aktivitas</Typography>
                  <Typography variant="subtitle2" fontWeight='bold' color={'#F0B10D'}>{bpkDetailMaterial?.header?.subActivity || '-'}</Typography>
                </div>
              </Box>
            </Grid>

          </Grid>
        </Paper>
      </div>

      <div className="mt-3">
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(
              q?.subActivityId &&
              (bpkDetailMaterial?.docs?.length > 0)) ?
              <Box>
                <>
                  <TableContainer component={Paper} className="my-5">
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
                      <TableHead >
                        <TableRow sx={{ background: "#E5E5E5", }}>
                          <TableCell className={c.th} rowSpan={2}>Nama Material</TableCell>
                          <TableCell className={c.th} rowSpan={2}>Satuan</TableCell>
                          <TableCell className={c.th} rowSpan={2}>Jumlah</TableCell>
                          <TableCell className={c.th} rowSpan={2}>Dosis</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody >
                        {
                          bpkDetailMaterial?.docs?.map((row: any, i: any) => (
                            <TableRow
                              key={row?.poNumber! + `${i}`}
                              sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                            >
                              <TableCell className={c.td} >{row?.rawMaterialName || '-'}</TableCell>
                              <TableCell className={c.td} >{row?.satuanName || '-'}</TableCell>
                              <TableCell className={c.td} >{row?.qty || '-'}</TableCell>
                              <TableCell className={c.td} >{fixedTwoNum(row?.dosis) || '-'}</TableCell>

                            </TableRow>
                          ))
                        }
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              </Box>
              :
              <EmptyStateModule orgName='BPK Material' moduleName='' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}


export default withRouter(BPKTableMaterial)