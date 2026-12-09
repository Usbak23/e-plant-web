import { ComponentProps } from '@app/model/ComponentProps'
import TableContainer from '@mui/material/TableContainer';
import { months } from '@app/presentation/utils/data';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import SelectBox from '@components/select-box';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import React, { useState, Fragment } from 'react'
import Table from '@mui/material/Table';
import DetailData from '../data'
import makeStyles from "@mui/styles/makeStyles";
import { Theme } from "@mui/material/styles";
import { RktDetail, RktMonth } from '@app/model/Rkt';
import EmptyStateModule from '@app/presentation/components/empty-state';

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" }
}))

const MaterialTab: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const data = props.db.ePlantation.rkt.getdetailRktStatus.data
  // const data = DetailData
  const optionsAll = data?.rktActivities?.material.map((m) => ({
    id: m?.rawMaterial?.id,
    value: m?.rawMaterial?.id,
    displayValue: m?.rawMaterial?.name || '-',
  })) || []

  const key = 'id';
  const options = [...new Map(optionsAll.map(item =>
    [item[key], item])).values()];


  const defaultMaterial = options?.length > 0 ? options[0].value : ''

  const [material, setMaterial] = useState(defaultMaterial)

  const selectedMaterial = data?.rktActivities?.material?.filter((m) => m?.rawMaterial?.id === material) || []

  return (
    <div style={{ display: "grid" }}>
      <Grid item xs={12} md={3} style={{ margin: 0, }}>
        <Box p={1} display="flex" style={{ padding: 0 }} alignItems="flex-start">
          <SelectBox
            id={'material'}
            name={'material'}
            onChange={(event, elm) => {
              setMaterial(event.target.value as string)
            }}
            value={material}
            options={options}
            placeholder={'Pilih Material'}
            formControlProps={{ style: { marginTop: 0, marginBottom: 16 } }}
          />
        </Box>
      </Grid>
      {selectedMaterial?.length > 0 ?
        <TableContainer component={Paper} >
          <Table sx={{ minWidth: 650, }} size="small" aria-label="simple table">
            <TableHead >
              <TableRow sx={{ background: "#E5E5E5", }}>
                <TableCell className={s.th} >Blok</TableCell>
                <TableCell className={s.th} >Luas Blok</TableCell>
                <TableCell className={s.th} >Kg / Ha</TableCell>
                <TableCell className={s.th} >Rotasi</TableCell>
                <TableCell className={s.th} >Total Material</TableCell>
                {months.map((month) => (
                  <TableCell className={s.th} align="center" key={month} >{month}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody >
              {
                selectedMaterial?.map((row: any) => (
                  <TableRow
                    key={row?.block?.id}
                    sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                  >
                    <TableCell className={s.td} component="th" scope="row">
                      {row?.block?.code || '-'}
                    </TableCell>
                    <TableCell className={s.td} >{row?.block?.blockArea || '-'} Ha</TableCell>
                    <TableCell className={s.td} >{row?.qty || '-'}</TableCell>
                    <TableCell className={s.td} >{row?.rotation || '-'}</TableCell>
                    <TableCell className={s.td} >{row?.totalMaterial || '-'}</TableCell>
                    {months.map(
                      (_, i) => {
                        const monthData = row?.rktMonths?.find((e: RktMonth) => e.month === (i + 1))
                        return (
                          <TableCell className={s.td} key={i}>{monthData?.qty || "-"}</TableCell>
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

export default MaterialTab