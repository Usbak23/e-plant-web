import React, {useState, useEffect, useContext, ChangeEvent, MouseEvent} from 'react'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import {Theme} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import IconButton from '@mui/material/IconButton'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import orderBy from 'lodash/orderBy'
import Table from '@mui/material/Table';
import Grid from '@mui/material/Grid';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditKHLKHTDialog from './create-edit-khl-kht'
import {ComponentProps} from '@app/model/ComponentProps'
import WagesTableContext, {WagesTableContextType} from '../context'
import {rupiah} from '@app/presentation/utils/data'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import DailyWagesEmployee from './_tabs'


export const useStylesSectionTable = makeStyles((theme: Theme) => ({
  rotate: {
    transform: "rotate(180deg)"
  },
  cards: {
    boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)',
    background: "white"
  },
  tableRow: {borderWidth: 0.5, borderColor: "#E5E5E5", borderLeft: 0, borderRight: 0},
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
}))

export interface SectionTableInterface extends ComponentProps {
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
  return Object.keys(sum).map((e: any) => ({month: parseInt(e), qty: sum[e]}))
}

export interface SectionTableInterfaceUnit extends SectionTableInterface {
  value?: number
  index?: number
}

const SectionTable: React.FC<SectionTableInterfaceUnit> = props => {
  const context = useContext<WagesTableContextType>(WagesTableContext)
  const [openCard, setOpenCard] = useState(true)
  const [rowIndex, setRowIndex] = useState(0)
  const classes = useStylesSectionTable()
  const contextData = context?.state?.params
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
        style={{display: 'flex', justifyContent: 'space-between', marginBottom: openCard ? 0 : 30, background: "#f2f2f2", boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)'}}>
        <Typography className={'font-semibold'} sx={{alignSelf: 'center'}} >{props.title}</Typography>
        <TableCardRow style={{flexDirection: "column", display: 'contents'}} col={1}>
          {props?.rightTitle && <Typography sx={{alignSelf: 'center'}} className={'font-semibold'}>{props.rightTitle} : {props?.rightValue}</Typography>}
        </TableCardRow>
        <TableCardRow col={1} style={{maxWidth: 20}}>
          <IconButton onClick={() => setOpenCard(!openCard)}>
            <KeyboardArrowDownIcon className={openCard ? classes.rotate : ""} />
          </IconButton>
        </TableCardRow>
      </TableCard>
      {
        openCard && props.title === 'Upah Harian' && (
          <>
            <TableCard
              // @ts-ignore
              style={{display: 'flex', alignItems: "center", marginTop: 20, background: "white", marginBottom: 30, boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)'}}>
              <Box sx={{flex: 1}}>
                Upah Minimum Harian (HK)
              </Box>
              <Box sx={{flex: 3}}>
                {rupiah.format(contextData?.dailyWages?.wages || 0)}
              </Box>
              {access?.master?.baseAndNormManage &&
                <Box>
                  <div className={'center'}>
                    <IconButton
                      onClick={async () => {
                        setOpenEdit(true)
                        setSelectedEditRow(contextData?.dailyWages)
                      }}
                    >
                      <CreateOutlinedIcon />
                    </IconButton>
                  </div>
                </Box>
              }
            </TableCard>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="DailyWages"
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />}
          </>
        )
      }
      {openCard && props.title === 'Karyawan Harian Lepas' && props.value === 0
        && (
          <>
            {/* @ts-ignore */}
            <TableContainer style={{marginBottom: 20, marginTop: 20}} components={{Container: props => <Paper {...props} elevation={0} />}} >
              <Table size="small" aria-label="simple table" style={{position: "relative"}}>
                <TableHead>
                  <TableRow sx={{background: '#E5E5E5', marginTop: 20}}>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Golongan</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Range BJR (Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Basis Premi (Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Dapat Basis</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Lebih Basis</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Kutib Brondolan</TableCell>
                    {access?.master?.baseAndNormManage &&
                      <TableCell align="center" className={classes.th} rowSpan={2} >Aksi</TableCell>
                    }
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    props.title === "Karyawan Harian Lepas" && props.value === 0 && orderBy(contextData?.khl, "groupCost.group", "asc")?.map((row: any, index: any) => {
                      return (
                        <TableRow
                          key={row?.id + `${index}`}
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: '#FFFF'}}
                        >
                          <TableCell className={classes.td} component="th" scope="row">{row?.groupCost?.group || '-'}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{(index === 0) ? "≤" : `${row?.groupCost?.symbol}`} {(index !== 0) && `${row?.groupCost?.start.toFixed(0)}`}{(index !== 0 && index !== 4) && " - "}{index !== 4 && `${row?.groupCost?.end}`}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{row?.premiBaseKg || 0}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiGetBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiMoreBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiPickLoose || 0)}</TableCell>
                          {access?.master?.baseAndNormManage &&
                            <TableCell className={classes.td}>
                              <div className={'center'}>
                                {/* <div className={'flex-grow'} /> */}
                                <IconButton
                                  onClick={() => {
                                    setOpenEdit(true)
                                    setSelectedEditRow(row)
                                    setRowIndex(index)
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                      )
                    })
                  }
                </TableBody>
              </Table>
            </TableContainer>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="KHL"
                value={props.value}
                index={props.index}
                rowIndex={rowIndex}
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />
            }
            <>
            </>
          </>
        )
      }
      {
        openCard && props.title === 'Karyawan Harian Lepas' && props.value === 1
        && (
          <>
            {/* @ts-ignore */}
            <TableContainer style={{marginBottom: 20, marginTop: 20}} components={{Container: props => <Paper {...props} elevation={0} />}} >
              <Table size="small" aria-label="simple table" style={{position: "relative"}}>
                <TableHead>
                  <TableRow sx={{background: '#E5E5E5', marginTop: 20}}>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Golongan</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Range BJR (Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Basis Premi (Janjang)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Dapat Basis</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Lebih Basis</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Kutib Brondolan</TableCell>
                    {access?.master?.baseAndNormManage &&
                      <TableCell align="center" className={classes.th} rowSpan={2} >Aksi</TableCell>
                    }
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    props.title === "Karyawan Harian Lepas" && props.value === 1 && orderBy(contextData?.khl, "groupCost.group", "asc")?.map((row: any, index: any) => {
                      return (
                        <TableRow
                          key={row?.id + `${index}`}
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: '#FFFF'}}
                        >
                          <TableCell className={classes.td} component="th" scope="row">{row?.groupCost?.group || '-'}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{(index === 0) ? "≤" : `${row?.groupCost?.symbol}`} {(index !== 0) && `${row?.groupCost?.start.toFixed(0)}`}{(index !== 0 && index !== 4) && " - "}{index !== 4 && `${row?.groupCost?.end}`}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{row?.premiBaseJanjang || 0}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiGetBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiMoreBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiPickLoose || 0)}</TableCell>
                          {access?.master?.baseAndNormManage &&
                            <TableCell className={classes.td}>
                              <div className={'center'}>
                                <IconButton
                                  onClick={() => {
                                    setOpenEdit(true)
                                    setSelectedEditRow(row)
                                    setRowIndex(index)
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                      )
                    })
                  }
                </TableBody>
              </Table>
            </TableContainer>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="KHL"
                value={props?.value}
                index={props?.index}
                rowIndex={rowIndex}
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />
            }
            <>
            </>
          </>
        )
      }
      {
        openCard && props.title === 'Karyawan Harian Tetap' && props.value === 0 && (
          <>
            {/* @ts-ignore */}
            <TableContainer style={{marginBottom: 20, marginTop: 20}} components={{Container: props => <Paper {...props} elevation={0} />}} >
              <Table size="small" aria-label="simple table" style={{position: "relative"}}>
                <TableHead>
                  <TableRow sx={{background: '#E5E5E5', marginTop: 20}}>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Golongan</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Range BJR (Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Basis Premi (Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Dapat Basis</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Lebih Basis</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Kutib Brondolan</TableCell>
                    {access?.master?.baseAndNormManage &&
                      <TableCell align="center" className={classes.th} rowSpan={2} >Aksi</TableCell>
                    }
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    props.title === "Karyawan Harian Tetap" && props.value === 0 && orderBy(contextData?.kht, "groupCost.group", "asc")?.map((row: any, index: any) => {
                      return (
                        <TableRow
                          key={row?.id + `${index}`}
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: '#FFFF'}}
                        >
                          <TableCell className={classes.td} component="th" scope="row">{row?.groupCost?.group || '-'}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{(index === 0) ? "≤" : `${row?.groupCost?.symbol}`} {(index !== 0) && `${row?.groupCost?.start.toFixed(0)}`}{(index !== 0 && index !== 4) && " - "}{index !== 4 && `${row?.groupCost?.end}`}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{row?.premiBaseKg || 0}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiGetBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiMoreBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiPickLoose || 0)}</TableCell>
                          {access?.master?.baseAndNormManage &&
                            <TableCell className={classes.td}>
                              <div className={'center'}>
                                <IconButton
                                  onClick={async () => {
                                    setOpenEdit(true)
                                    setSelectedEditRow(row)
                                    setRowIndex(index)
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                      )
                    })
                  }
                </TableBody>
              </Table>
            </TableContainer>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="KHT"
                value={props?.value}
                index={props?.index}
                rowIndex={rowIndex}
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />
            }
          </>
        )
      }
      {
        openCard && props.title === 'Karyawan Harian Tetap' && props.value === 1 && (
          <>
            {/* @ts-ignore */}
            <TableContainer style={{marginBottom: 20, marginTop: 20}} components={{Container: props => <Paper {...props} elevation={0} />}} >
              <Table size="small" aria-label="simple table" style={{position: "relative"}}>
                <TableHead>
                  <TableRow sx={{background: '#E5E5E5', marginTop: 20}}>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Golongan</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Range BJR (Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Basis Premi (Janjang)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Dapat Basis Kg (Rp/HK)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Lebih Basis (Rp/Kg)</TableCell>
                    <TableCell align="center" className={classes.th} rowSpan={2} >Premi Kutib Brondolan (Rp/Kg)</TableCell>
                    {access?.master?.baseAndNormManage &&
                      <TableCell align="center" className={classes.th} rowSpan={2} >Aksi</TableCell>
                    }
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    props.title === "Karyawan Harian Tetap" && props?.value === 1 && orderBy(contextData?.kht, "groupCost.group", "asc")?.map((row: any, index: any) => {
                      return (
                        <TableRow
                          key={row?.id + `${index}`}
                          sx={{borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: '#FFFF'}}
                        >
                          <TableCell className={classes.td} component="th" scope="row">{row?.groupCost?.group || '-'}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{(index === 0) ? "≤" : `${row?.groupCost?.symbol}`} {(index !== 0) && `${row?.groupCost?.start.toFixed(0)}`}{(index !== 0 && index !== 4) && " - "}{index !== 4 && `${row?.groupCost?.end}`}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{row?.premiBaseJanjang || 0}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiGetBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiMoreBaseRp || 0)}</TableCell>
                          <TableCell className={classes.td} component="th" scope="row">{rupiah.format(row?.premiPickLoose || 0)}</TableCell>
                          {access?.master?.baseAndNormManage &&
                            <TableCell className={classes.td}>
                              <div className={'center'}>
                                {/* <div className={'flex-grow'} /> */}
                                <IconButton
                                  onClick={async () => {
                                    setOpenEdit(true)
                                    setSelectedEditRow(row)
                                    setRowIndex(index)
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                      )
                    })
                  }
                </TableBody>
              </Table>
            </TableContainer>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="KHT"
                value={props?.value}
                index={props?.index}
                rowIndex={rowIndex}
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />
            }
          </>
        )
      }
      {
        openCard && props.title === 'Upah Borongan' && props?.value === 0 && (
          <>
            <TableCard
              // @ts-ignore
              style={{display: 'flex', alignItems: "center", marginTop: 20, background: "white", marginBottom: 30, boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)'}}>
              <Box sx={{flex: 1}}>
                Upah Minimum Borongan per Kg
              </Box>
              <Box sx={{flex: 3}}>
                {rupiah.format(contextData?.jobber?.wages || 0)}
              </Box>
              {access?.master?.baseAndNormManage &&
                <Box>
                  <div className={'center'}>
                    {/* <div className={'flex-grow'} /> */}
                    <IconButton
                      onClick={async () => {
                        setOpenEdit(true)
                        setSelectedEditRow(contextData?.jobber?.wages)
                      }}
                    >
                      <CreateOutlinedIcon />
                    </IconButton>
                  </div>
                </Box>
              }
            </TableCard>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="Jobber"
                value={props?.value}
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />}
          </>
        )
      }
      {
        openCard && props.title === 'Upah Borongan' && props?.value === 1 && (
          <>
            <TableCard
              // @ts-ignore
              style={{display: 'flex', alignItems: "center", marginTop: 20, background: "white", marginBottom: 30, boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)'}}>
              <Box sx={{flex: 1}}>
                Upah Minimum Borongan per Janjang
              </Box>
              <Box sx={{flex: 3}}>
                {rupiah.format(contextData?.jobber?.wageJanjang || 0)}
              </Box>
              {access?.master?.baseAndNormManage &&
                <Box>
                  <div className={'center'}>
                    {/* <div className={'flex-grow'} /> */}
                    <IconButton
                      onClick={async () => {
                        setOpenEdit(true)
                        setSelectedEditRow(contextData?.jobber?.wageJanjang)
                      }}
                    >
                      <CreateOutlinedIcon />
                    </IconButton>
                  </div>
                </Box>
              }
            </TableCard>
            {access?.master?.baseAndNormManage &&
              <CreateOrEditKHLKHTDialog
                {...props}
                mode="Jobber"
                value={props?.value}
                openCloseState={[openEdit, setOpenEdit]}
                isEdit={true}
                initEditValue={selectedEditRow!}
                callback={() => {
                  setSelectedEditRow(null)
                }}
              />}
          </>
        )
      }
    </div >
  )
}


export default SectionTable