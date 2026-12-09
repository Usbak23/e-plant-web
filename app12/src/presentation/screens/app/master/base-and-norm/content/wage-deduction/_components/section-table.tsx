import React, { useState, useEffect, useContext, ChangeEvent, MouseEvent } from 'react'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import IconButton from '@mui/material/IconButton'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import * as _ from 'lodash'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditKHLKHTDialog from './create-edit-khl-kht'
import { ComponentProps } from '@app/model/ComponentProps'
import { Button, Card, Grid } from '@mui/material'
import WageDeductionTableContext, { WageDeductionTableContextType } from '../context'
import { rupiah } from '@app/presentation/utils/data'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'


const useStyles = makeStyles((theme: Theme) => ({
  cards: {
    boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)',
    textAlign: "left"
  },
  rotate: {
    transform: "rotate(180deg)"
  },
  tr: {
    lineHeight: 2
  },
  tdDoubleDot: {
    paddingLeft: 10,
    display: "flex",
    textAlign: "end"
  },
}))

interface SectionTableInterface extends ComponentProps {
  title?: string
  rightTitle?: string
  rightValue?: any
  data?: any
  withSummary?: boolean
}

const dataTableFreeLance = [
  {
    "id": "03dfb927-7082-41ce-a2d5-5da6f28869d5",
    "group": "I",
    "start": 0,
    "end": 4,
    "symbol": "<="
  },
  {
    "id": "03dfb927-7082-41ce-a2d5-5da6f28869d5",
    "group": "II",
    "start": 4,
    "end": 7,
    "symbol": ">"
  },
  {
    "id": "03dfb927-7082-41ce-a2d5-5da6f28869d5",
    "group": "III",
    "start": 7,
    "end": 9,
    "symbol": ">"
  },
  {
    "id": "03dfb927-7082-41ce-a2d5-5da6f28869d5",
    "group": "IV",
    "start": 9,
    "end": 15,
    "symbol": ">"
  },
  {
    "id": "03dfb927-7082-41ce-a2d5-5da6f28869d5",
    "group": "V",
    "start": 15,
    "end": 0,
    "symbol": ">"
  }
]

const dataTableFreeLancePieceworkContrac = [
  {
    "id": "03dfb927-7082-41ce-a2d5-5dadaeaeda",
    "name": "Upah Karyawan (Rp/Kg)"
  }
]

const sumTable = (data: any[]) => {
  const sum: any = {}
  data.forEach((e: any) =>
    e.dataEveryMonth.forEach((a: any) =>
      // @ts-ignore
      sum[a.month] = !sum[a.month] ? a.qty : sum[a.month] + a.qty
    ))
  return Object.keys(sum).map((e: any) => ({ month: parseInt(e), qty: sum[e] }))
}

const SectionTable: React.FC<SectionTableInterface> = props => {
  const context = useContext<WageDeductionTableContextType>(WageDeductionTableContext)
  const [openCard, setOpenCard] = useState(true)
  const classes = useStyles()
  const contextData = context?.state?.params
  // const summary = sumTable(props?.data || [])
  const [mode, setMode] = useState('')
  const [openEdit, setOpenEdit] = useState(false)
  const [selectedEditRow, setSelectedEditRow] = useState<any>()
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }
  return (
    <div>
      <TableCard
        // @ts-ignore
        onClick={() => setOpenCard(!openCard)}
        style={{ display: 'flex', justifyContent: 'space-between', marginBottom: openCard ? 0 : 30, background: "#f2f2f2", boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)' }}>
        <Typography className={'font-semibold'} sx={{ alignSelf: 'center' }} >{props.title}</Typography>
        <TableCardRow style={{ flexDirection: "column", display: 'contents' }} col={1}>
          {props?.rightTitle && <Typography sx={{ alignSelf: 'center' }} className={'font-semibold'}>{props.rightTitle} : {props?.rightValue}</Typography>}
        </TableCardRow>
        <TableCardRow col={1} style={{ maxWidth: 20 }}>
          <IconButton onClick={() => setOpenCard(!openCard)}>
            <KeyboardArrowDownIcon className={openCard ? classes.rotate : ""} />
          </IconButton>
        </TableCardRow>
      </TableCard>
      {openCard && props.title === 'Karyawan Harian Lepas' && (
        <>
          <Card className={`my-5 p-10 ${classes?.cards}`}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={access?.master?.baseAndNormManage ? 5.8 : 6}>
                <table>
                  <tbody>
                    <tr className={classes?.tr}>
                      <th>Potongan Mutu Ancak</th>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Buah Matang Tidak Dipanen (Rp/Janjang)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.ripeFruitNotHarvested || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Brondolan di Piringan dan Pasar Pikul (Rp/Temuan)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.looseOnThePlate || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Pelepah Sengkleh (Rp/Pokok)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.brokenMidrib || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <th>Potongan Mutu Buah</th>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Buah Mentah (Rp/Janjang)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.rawFruit || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Buah Lewat Matang (Rp/Janjang)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.overRipeFruit || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Brondolan Tidak Dikutip (Rp/Piringan)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.looseFruitNotTaken || 0)}</td>
                    </tr>
                  </tbody>
                </table>
              </Grid>
              <Grid item xs={12} md={access?.master?.baseAndNormManage ? 4.2 : 6}>
                <table>
                  <tbody>
                    <tr className={classes?.tr}>
                      <th><br /></th>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Buah Matahari (Rp/Pokok)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.sunFruit || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Brondolan di TPH (Rp/TPH)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.looseOnTph || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Pelepah di Piringan (Rp/Piringan)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.midribOnThePlate || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <th><br /></th>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Buah Busuk (Rp/Kg)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.rottenFruit || 0)}</td>
                    </tr>
                    <tr className={classes?.tr}>
                      <td>Gagang Panjang (Rp/Janjang)</td>
                      <td className={classes?.tdDoubleDot}>:</td>
                      <td>{rupiah.format(contextData?.khl?.longHandle || 0)}</td>
                    </tr>
                  </tbody>
                </table>
              </Grid>
              {access?.master?.baseAndNormManage &&
                <Grid item xs={12} md={2}>
                  <Box className="flex justify-end">
                    <Button onClick={() => {
                      setOpenEdit(true)
                      setMode("KHL")
                      setSelectedEditRow(contextData?.khl)
                    }}>Ubah Premi</Button>
                  </Box>
                </Grid>
              }
            </Grid>
          </Card>
          <>
          </>
        </>
      )
      }
      {
        openCard && props.title === 'Karyawan Harian Tetap' && (
          <>
            <Card className={`my-5 p-10 ${classes?.cards}`}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={access?.master?.baseAndNormManage ? 5.8 : 6}>
                  <table>
                    <tbody>
                      <tr className={classes?.tr}>
                        <th>Potongan Mutu Ancak</th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Matang Tidak Dipanen (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.ripeFruitNotHarvested || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Brondolan di Piringan dan Pasar Pikul (Rp/Temuan)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.looseOnThePlate || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Pelepah Sengkleh (Rp/Pokok)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.brokenMidrib || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <th>Potongan Mutu Buah</th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Mentah (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.rawFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Lewat Matang (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.overRipeFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Brondolan Tidak Dikutip (Rp/Piringan)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.looseFruitNotTaken || 0)}</td>
                      </tr>
                    </tbody>
                  </table>
                </Grid>
                <Grid item xs={12} md={access?.master?.baseAndNormManage ? 4.2 : 6}>
                  <table>
                    <tbody>
                      <tr className={classes?.tr}>
                        <th><br /></th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Matahari (Rp/Pokok)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.sunFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Brondolan di TPH (Rp/TPH)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.looseOnTph || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Pelepah di Piringan (Rp/Piringan)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.midribOnThePlate || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <th><br /></th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Busuk (Rp/Kg)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.rottenFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Gagang Panjang (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.kht?.longHandle || 0)}</td>
                      </tr>
                    </tbody>
                  </table>
                </Grid>
                {access?.master?.baseAndNormManage &&
                  <Grid item xs={12} md={2}>
                    <Box className="flex justify-end">
                      <Button onClick={() => {
                        setOpenEdit(true)
                        setMode("KHT")
                        setSelectedEditRow(contextData?.kht)
                      }}>Ubah Premi</Button>
                    </Box>
                  </Grid>
                }
              </Grid>
            </Card>
            <>
            </>
          </>
        )
      }
      {
        openCard && props.title === 'Karyawan Borongan' && (
          <>
            <Card className={`my-5 p-10 ${classes?.cards}`}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={access?.master?.baseAndNormManage ? 5.8 : 6}>
                  <table>
                    <tbody>
                      <tr className={classes?.tr}>
                        <th>Potongan Mutu Ancak</th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Matang Tidak Dipanen (Rp/Kg)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.ripeFruitNotHarvested || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Brondolan di Piringan dan Pasar Pikul (Rp/Temuan)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.looseOnThePlate || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Pelepah Sengkleh (Rp/Pokok)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.brokenMidrib || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <th>Potongan Mutu Buah</th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Mentah (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.rawFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Lewat Matang (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.overRipeFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Brondolan Tidak Dikutip (Rp/Piringan)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.looseFruitNotTaken || 0)}</td>
                      </tr>
                    </tbody>
                  </table>
                </Grid>
                <Grid item xs={12} md={access?.master?.baseAndNormManage ? 4.2 : 6}>
                  <table>
                    <tbody>
                      <tr className={classes?.tr}>
                        <th><br /></th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Matahari (Rp/Pokok)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.sunFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Brondolan di TPH (Rp/TPH)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.looseOnTph || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Pelepah di Piringan (Rp/Piringan)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.midribOnThePlate || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <th><br /></th>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Buah Busuk (Rp/Kg)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.rottenFruit || 0)}</td>
                      </tr>
                      <tr className={classes?.tr}>
                        <td>Gagang Panjang (Rp/Janjang)</td>
                        <td className={classes?.tdDoubleDot}>:</td>
                        <td>{rupiah.format(contextData?.jobber?.longHandle || 0)}</td>
                      </tr>
                    </tbody>
                  </table>
                </Grid>
                {access?.master?.baseAndNormManage &&
                  <Grid item xs={12} md={2}>
                    <Box className="flex justify-end">
                      <Button onClick={() => {
                        setOpenEdit(true)
                        setMode("Jobber")
                        setSelectedEditRow(contextData?.jobber)
                      }}>Ubah Premi</Button>
                    </Box>
                  </Grid>
                }
              </Grid>
            </Card>
            <>
            </>
          </>
        )
      }
      {access?.master?.baseAndNormManage &&
        <CreateOrEditKHLKHTDialog
          {...props}
          mode={mode}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          initEditValue={selectedEditRow!}
          callback={() => {
            setSelectedEditRow(null)
          }}
        />
      }
    </div >
  )
}


export default SectionTable