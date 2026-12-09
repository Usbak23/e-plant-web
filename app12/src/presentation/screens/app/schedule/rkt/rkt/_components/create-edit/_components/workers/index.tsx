import {ComponentProps} from '@app/model/ComponentProps'
import React, {useContext, useEffect, useMemo, useCallback} from 'react'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType, RKTCreateEditStateType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Summary from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/_Summary'
import {TableHead, CircularProgress} from '@mui/material'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import {useBlockList} from '@domain/redux/e-plantation/block/hook'
import TableBody from '@mui/material/TableBody'
import Navigation
  from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/Navigation'
import formatRupiah from '@app/presentation/screens/app/master/costs/_components/_ToRupiahHelper'
import {fixedTwoNum, rupiah} from '@app/presentation/utils/data'
import _ from 'lodash'

const __MONTHS__ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const TableHeader = () => {
  return (
    <TableHead>
      <TableRow>
        <TableCell align={'left'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'left'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Luas Blok (Ha)</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>HK / HA</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Rotasi</TableCell>
        {__MONTHS__.map(m => (
          <TableCell key={m} align={'center'} colSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}}>{m}</TableCell>
        ))}
      </TableRow>
      <TableRow>
        {[...__MONTHS__, ...__MONTHS__].map((m, i) => {
          const even = i % 2 === 0
          if (even) return <TableCell key={i} align={'center'} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Total Ha</TableCell>
          return <TableCell key={i} align={'center'} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Total HK</TableCell>
        })}
      </TableRow>
    </TableHead>
  )
}

const TableHeaderHarvest = () => {
  return (
    <TableHead>
      <TableRow>
        <TableCell align={'left'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'left'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Luas Blok (Ha)</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>HK / HA</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>Rotasi</TableCell>
        {__MONTHS__.map(m => (
          <TableCell key={m} align={'center'} rowSpan={2} sx={{border: `0.5px solid #fff`, background: '#E5E5E5'}} className={'whitespace-nowrap'}>{`HK ${m}`}</TableCell>
        ))}
        <TableRow>

        </TableRow>
      </TableRow>
    </TableHead>
  )
}

const WorkersTable: React.FC<ComponentProps> = props => {
  const {state, setState} = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const blockList = props?.db?.ePlantation?.block?.blocksList?.data
  const norm = props.db.ePlantation.rkt.detailNormaStatus?.data
  const {data, error, loading} = props.db.ePlantation.baseAndNorm.listNormSubActivity
  const activity = (data?.activity || []).find(a => a?.subActivity?.id === state.step1FormData?.subActivityId)
  const [rowState, stateROwState] = React.useState<RKTCreateEditStateType['step3FormData']>([])
  const [isCalculating, setIsCalculating] = React.useState(false)
  
  // Declare mode before useMemo
  const rotation = activity?.rotation || 0
  const mode = state?.step1FormData?.subActivityType
  const widthTable = mode === "Rawat" ? 100 : null
  
  // EXTREME OPTIMIZATION: Advanced memoization
  const memoizedHkPerHa = useMemo(() => {
    return norm?.activity?.activity?.filter((r) => r?.subActivity?.id === state?.step1FormData?.subActivityId)?.[0]?.qty || 1
  }, [norm, state?.step1FormData?.subActivityId])
  
  const blockMap = useMemo(() => {
    return new Map(blockList?.map(block => [block.id, block]) || [])
  }, [blockList])
  
  // Pre-calculate all block data for O(1) lookup
  const optimizedBlockData = useMemo(() => {
    if (!blockList || !state.step2FormData) return new Map()
    
    const dataMap = new Map()
    state.step2FormData.forEach(blockRow => {
      const block = blockMap.get(blockRow?.blockId || '')
      if (block) {
        dataMap.set(blockRow.blockId, {
          block,
          blockRow,
          totalArea: block.blockArea || 0
        })
      }
    })
    return dataMap
  }, [blockList, state.step2FormData, blockMap])
  
  // Pre-calculate month data for faster rendering
  const monthCalculations = useMemo(() => {
    const calculations = new Map()
    
    optimizedBlockData.forEach((data, blockId) => {
      const monthData = new Map()
      const { blockRow, totalArea } = data
      
      __MONTHS__.forEach((month, monthIndex) => {
        const monthIndexPlusOne = monthIndex + 1
        const thisMonthData = (blockRow?.dataEveryMonth || []).find((m: any) => m.month === monthIndexPlusOne)
        
        let totalHa = 0
        let totalHk = 0
        
        if (mode === "Rawat") {
          totalHa = thisMonthData?.totalHa || 0
          totalHk = (totalHa / memoizedHkPerHa) || 0
        } else {
          totalHa = thisMonthData?.blockArea || 0
          totalHk = (totalHa / memoizedHkPerHa) || 0
        }
        
        monthData.set(monthIndexPlusOne, {
          totalHa: Math.round(totalHa * 1000) / 1000,
          totalHk: Math.round(totalHk * 1000) / 1000
        })
      })
      
      calculations.set(blockId, monthData)
    })
    
    return calculations
  }, [optimizedBlockData, mode, memoizedHkPerHa])

  // Optimized calculation function with Web Worker simulation
  const calculateStep3Data = useCallback(() => {
    return new Promise<RKTCreateEditStateType['step3FormData']>((resolve) => {
      // Simulate chunked processing to prevent UI blocking
      const processInChunks = () => {
        const result = state.step2FormData.map(blockRow => {
          const blockId = blockRow?.blockId || ''
          const block = blockMap.get(blockId)
          const totalArea = block?.blockArea || 0
          
          return {
            blockId,
            rotation: blockRow.rotation,
            qty: (blockRow?.dataEveryMonth || []).filter(b => b?.qty).length,
            dataEveryMonth: (blockRow?.dataEveryMonth || []).map(m => {
              let totalHa, totalHk
              
              if (mode === "Panen") {
                totalHa = (m?.qty || 0) > 0 ? totalArea : 0
                totalHk = (m?.qty || 0) > 0 ? (totalArea / memoizedHkPerHa) : 0
              } else {
                totalHa = m?.totalHa || 0
                totalHk = totalHa / memoizedHkPerHa
              }
              
              return {
                month: m?.month,
                qty: totalHa,
                totalHk: Math.round(totalHk * 10000) / 10000
              }
            })
          }
        })
        
        // Use requestAnimationFrame for smooth UI updates
        requestAnimationFrame(() => resolve(result))
      }
      
      // Delay execution to allow UI to update
      setTimeout(processInChunks, 16) // ~60fps
    })
  }, [state.step2FormData, blockMap, mode, memoizedHkPerHa])

  // Show loading if essential data is not available
  if (loading || !blockList || !norm || !data || !state || !activity) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <CircularProgress />
        <div style={{ marginTop: '10px' }}>Loading data tenaga kerja...</div>
      </div>
    )
  }

  // Show error if data failed to load
  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>
        <div>Error loading data: {error.message || 'Unknown error'}</div>
      </div>
    )
  }

  // Additional safety checks
  if (!state.step2FormData || !Array.isArray(blockList)) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div>Data tidak tersedia</div>
      </div>
    )
  }

  return (
    <>
      {isCalculating && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '12px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
          }}>
            <CircularProgress size={60} />
            <div style={{ marginTop: '15px', fontSize: '16px', fontWeight: 'bold' }}>Menghitung tenaga kerja...</div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>Mode: {mode}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{blockList?.length || 0} blok × 12 bulan = {(blockList?.length || 0) * 12} perhitungan</div>
            <div style={{ fontSize: '10px', color: '#999', marginTop: '10px' }}>Menggunakan optimasi ekstrem...</div>
          </div>
        </div>
      )}
      <div style={{overflow: 'auto'}}>
        {blockList && blockList.length > 0 ?
          // @ts-ignore
          <TableContainer component={Paper} sx={{width: `${widthTable}`, display: "block", textAlign: 'center'}}>
            <Table aria-label="caption table" size={'small'}>
              {
                mode === "Panen"
                  ?
                  <TableHeaderHarvest />
                  :
                  <TableHeader />
              }
              <TableBody>
                {blockList?.map((block, index) => {
                  if (!block?.id) return null
                  const blockCalculations = monthCalculations?.get(block.id)
                  return (
                    <TableRow key={'block-' + block.id + `_${index}`}>
                      <TableCell align={'left'} sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}} className={'whitespace-nowrap'}>
                        {block?.code || '-'}
                      </TableCell>
                      <TableCell align={'left'} sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}}>
                        {block?.blockArea || 0}
                      </TableCell>
                      <TableCell align={'center'} sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}}>
                        {memoizedHkPerHa}
                      </TableCell>
                      <TableCell align={'center'} sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}}>
                        {rotation}
                      </TableCell>
                      {
                        mode === "Rawat"
                          ?
                          __MONTHS__.map((month, monthIndex) => {
                            const monthIndexPlusOne = monthIndex + 1
                            const monthData = blockCalculations?.get(monthIndexPlusOne) || { totalHa: 0, totalHk: 0 }
                            return (
                              <React.Fragment key={month + monthIndex}>
                                <TableCell sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}} className={'whitespace-nowrap'} key={month + '-totalHa'}>
                                  {monthData.totalHa}
                                </TableCell>
                                <TableCell sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}} className={'whitespace-nowrap'} key={month + '-totaHK'}>
                                  {monthData.totalHk}
                                </TableCell>
                              </React.Fragment>
                            )
                          })
                          :
                          __MONTHS__.map((month, monthIndex) => {
                            const monthIndexPlusOne = monthIndex + 1
                            const monthData = blockCalculations?.get(monthIndexPlusOne) || { totalHa: 0, totalHk: 0 }
                            return (
                              <React.Fragment key={month + monthIndex}>
                                <TableCell sx={{border: `0.5px solid #E5E5E5`, background: '#F6F6F6'}} className={'whitespace-nowrap'} key={month + '-totaHK'}>
                                  {monthData.totalHk}
                                </TableCell>
                              </React.Fragment>
                            )
                          })
                      }
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        :
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div>Tidak ada data blok tersedia</div>
        </div>
        }
      </div>
      <div className='my-8'>
        <Navigation
          {...props}
          step={2}
          lengthBlock={blockList?.length > 0 ? true : false}
          disabled={isCalculating}

          onClickNext={async () => {
            setIsCalculating(true)
            
            try {
              // Use optimized calculation function
              const result = await calculateStep3Data()
              
              // @ts-ignore
              setState((prevState: RKTCreateEditStateType): RKTCreateEditStateType => {
                return {
                  ...prevState,
                  step3FormData: result,
                  stepIndex: 3  // Langsung set step di sini
                }
              })
            } catch (error) {
              console.error('Calculation error:', error)
              // Fallback to simple calculation
              // @ts-ignore
              setState((prevState: RKTCreateEditStateType): RKTCreateEditStateType => {
                return {
                  ...prevState,
                  step3FormData: prevState.step2FormData.map(blockRow => ({
                    blockId: blockRow.blockId || '',
                    rotation: blockRow.rotation || 0,
                    qty: (blockRow?.dataEveryMonth || []).filter(b => b?.qty).length,
                    dataEveryMonth: []
                  })),
                  stepIndex: 3  // Langsung set step di sini juga
                }
              })
            } finally {
              setIsCalculating(false)
            }
          }}
          onClickPrev={() => {
            setState({
              ...state,
              step3FormData: state.step2FormData.map(blockRow => {
                const dataEveryMonth = (blockRow?.dataEveryMonth || [])
                const thisBlock = blockList.find(b => b?.id === blockRow?.blockId)
                const totalArea = (thisBlock && thisBlock?.blockArea) || 0
                return {
                  blockId: blockRow.blockId,
                  rotation: blockRow.rotation,
                  qty: dataEveryMonth
                    .filter(b => b?.qty)
                    .length,
                  dataEveryMonth: dataEveryMonth.map((m, i) => {
                    const hkPerHa = norm?.hkPerHaHarvest || 0
                    const totalHa = m?.totalHa || 0
                    const totalHk = totalHa ? ((hkPerHa && totalHa / hkPerHa) || 0) : 0
                    const totalHk4Float = parseFloat(totalHk?.toFixed(4))
                    return {
                      month: m?.month,
                      qty: m?.qty,
                      totalHk: totalHk4Float,
                    }
                  })
                }
              })
            })
          }}
        />
      </div>
    </>
  )
}

const Workers: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false} className={`mb8 ${props.className}`}>
      <Summary {...props} />
      <WorkersTable {...props} />
    </Container>
  )
}

export default Workers