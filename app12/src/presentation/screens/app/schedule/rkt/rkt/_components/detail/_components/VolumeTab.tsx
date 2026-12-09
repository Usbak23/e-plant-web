import { ComponentProps } from '@app/model/ComponentProps'
import TableContainer from '@mui/material/TableContainer';
import { months } from '@app/presentation/utils/data';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import React, { Fragment } from 'react'
import Table from '@mui/material/Table';
import DetailData from '../data';
import makeStyles from "@mui/styles/makeStyles";
import { Theme } from "@mui/material/styles";
import { RktMonth } from '@app/model/Rkt';
import EmptyStateModule from '@app/presentation/components/empty-state';
import { Typography } from '@mui/material';


const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" }
}))

const VolumeTab: React.FC<ComponentProps> = props => {
  const data = props.db.ePlantation.rkt.getdetailRktStatus.data
  // const data = DetailData
  const s = useStyles()

  return (
    <div style={{ display: "grid" }}>
      {data && data?.rktActivities?.physicalVolume?.length > 0 ?
        <TableContainer component={Paper} >
          <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
            <TableHead >
              <TableRow sx={{ background: "#E5E5E5", }}>
                <TableCell className={s.th} rowSpan={2} >Blok</TableCell>
                <TableCell className={s.th} rowSpan={2} >Luas Blok</TableCell>
                <TableCell className={s.th} rowSpan={2} >Rotasi</TableCell>
                <TableCell className={s.th} rowSpan={2}>Volume Fisik (Kg)</TableCell>
                {months.map((month) => (
                  <TableCell className={s.th} align="center" colSpan={data && data?.subActivity?.category == 'Panen' ? 4 : 2} key={month} >{month}</TableCell>
                ))}
              </TableRow>
              <TableRow sx={{ background: "#E5E5E5", }}>
                {
                  (data && data?.subActivity?.category == "Rawat") && months.map((e) => (
                    <Fragment key={e}>
                      <TableCell className={s.th}>Rotasi Ha</TableCell>
                      <TableCell className={s.th}>Total Ha</TableCell>
                    </Fragment>
                  ))
                }
                {
                  (data && data?.subActivity?.category == "Panen") && months.map((e) => (
                    <Fragment key={e}>
                      <TableCell className={s.th}>Kg</TableCell>
                      <TableCell className={s.th}>JJG</TableCell>
                      <TableCell className={s.th}>BJR</TableCell>
                      <TableCell className={s.th}>Yield</TableCell>
                    </Fragment>
                  ))
                }
              </TableRow>
            </TableHead>
            <TableBody >
              {
                data && data?.rktActivities?.physicalVolume?.map((row) => (
                  <TableRow
                    key={row?.block?.id}
                    sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                  >
                    <TableCell className={s.td} component="th" scope="row">
                      {row?.block?.code}
                    </TableCell>
                    <TableCell className={s.td} >{row?.block?.blockArea}</TableCell>
                    <TableCell className={s.td} >{row?.rotation}</TableCell>
                    <TableCell className={s.td} >{row?.physicalVolume}</TableCell>
                    {months.map(
                      (_, i) => {
                        const monthData = row?.rktMonths?.find((e: RktMonth) => e.month === (i + 1))
                        return (
                          <Fragment key={monthData?.month}>
                            {
                              (data && data?.subActivity?.category == "Panen") && (<>
                                <TableCell className={s.td}>{monthData?.qty || "-"}</TableCell>
                                <TableCell className={s.td}>{monthData?.janjang || "-"}</TableCell>
                                <TableCell className={s.td}>{monthData?.bjr || "-"}</TableCell>
                                <TableCell className={s.td}>{monthData?.yield || "-"}</TableCell>
                              </>)
                            }
                            {
                              (data && data?.subActivity?.category == "Rawat") && (<>
                                <TableCell className={s.td}>{monthData?.qty || "-"}</TableCell>
                                <TableCell className={s.td}>{monthData?.totalHa || "-"}</TableCell>
                              </>)
                            }

                          </Fragment>
                        )
                      })}
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        :
        <EmptyStateModule orgName="" moduleName="" {...props} />
      }
    </div >
  )
}

export default VolumeTab