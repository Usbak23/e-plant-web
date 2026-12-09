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
import makeStyles from "@mui/styles/makeStyles";
import { Theme } from "@mui/material/styles";
import { RktMonth2 } from '@app/model/Rkt';
import EmptyStateModule from '@app/presentation/components/empty-state';

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" }
}))

const EmployeeTab: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const data = props.db.ePlantation.rkt.getdetailRktStatus.data
  const subActivity = data?.subActivity?.category
  // const data = DetailData

  return (
    <div style={{ display: "grid" }}>
      {data?.rktActivities?.worker?.length > 0 ?
        <TableContainer component={Paper} >
          <Table sx={{ minWidth: 650, }} size="small" aria-label="simple table">
            <TableHead >
              <TableRow sx={{ background: "#E5E5E5", }}>
                <TableCell className={s.th} rowSpan={2}>Blok</TableCell>
                <TableCell className={s.th} rowSpan={2}>Luas Blok (Ha)</TableCell>
                <TableCell className={s.th} rowSpan={2}>Ha / HK</TableCell>
                <TableCell className={s.th} rowSpan={2}>Rotasi</TableCell>
                {
                  subActivity === 'Rawat' ?
                    months.map((month) => (
                      <TableCell className={s.th} align="center" colSpan={2} key={month} >{month}</TableCell>
                    ))
                    :
                    months.map(m => (
                      <TableCell key={m} align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>{`HK ${m}`}</TableCell>
                    ))
                }
              </TableRow>
              {
                subActivity === 'Rawat' ?
                  <TableRow sx={{ background: "#E5E5E5", }}>
                    {
                      months.map((e) => (
                        <Fragment key={e}>
                          <TableCell className={s.th}>Total Ha</TableCell>
                          <TableCell className={s.th}>Total Hk</TableCell>
                        </Fragment>
                      ))
                    }
                  </TableRow>
                  :
                  undefined
              }

            </TableHead>
            <TableBody >
              {
                data?.rktActivities?.worker.map((row) => (
                  <TableRow
                    key={row?.block?.id}
                    sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                  >
                    <TableCell className={s.td} component="th" scope="row">
                      {row?.block?.code}
                    </TableCell>
                    <TableCell className={s.td} >{row?.block?.blockArea}</TableCell>
                    <TableCell className={s.td} >{row?.qty}</TableCell>
                    <TableCell className={s.td} >{row?.rotation}</TableCell>
                    {months.map(
                      (_, i) => {
                        const monthData = row?.rktMonths?.find((e: RktMonth2) => e.month === (i + 1))
                        return (
                          subActivity == 'Rawat' ?
                            <Fragment key={monthData?.month}>
                              <TableCell className={s.td}>{monthData?.qty || "-"}</TableCell>
                              <TableCell className={s.td} >{monthData?.totalHk || "-"}</TableCell>
                            </Fragment>
                            :
                            <Fragment key={monthData?.month}>
                              <TableCell className={s.td}>{monthData?.totalHk || "-"}</TableCell>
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

export default EmployeeTab