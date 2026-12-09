import React, { useContext, useEffect, useState, useMemo } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType, RKTCreateEditStateType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import { useBlockList } from '@domain/redux/e-plantation/block/hook'
import TableBody from '@mui/material/TableBody'
import { BlockType } from '@app/model/Block'
import CustomInputForTable from '@presentation/screens/app/schedule/rkt/rkt/_components/CustomInputForTable'
import * as _ from 'lodash'
import Navigation
  from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/Navigation'
import { Box, Typography } from '@mui/material'
import { fixedTwoNum } from '@app/presentation/utils/data'
import TableSkeleton from '@app/presentation/components/table-skeleton'
import FileUploadHarvest from './FileUploadHarvest'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'


const __MONTHS__ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

// Memoized BlockRow component untuk mengurangi re-renders
const BlockRow = React.memo(({ 
  block, 
  index, 
  rotation, 
  rowStateData, 
  onInputChange,
  onBulkPaste
}: {
  block: BlockType
  index: number
  rotation: number
  rowStateData: any
  onInputChange: (value: string, block: BlockType, month: number, index: number, column: 'kg' | 'jjg') => void
  onBulkPaste: (values: string[], startIndex: number, month: number, column: 'kg' | 'jjg') => void
}) => {
  return (
    <TableRow key={'block-' + block.id + `_${index}`}>
      <TableCell align={'left'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', position: 'sticky', left: 0, zIndex: 2, minWidth: '100px', maxWidth: '100px' }} className={'whitespace-nowrap'}>
        {block?.code || '-'}
      </TableCell>
      <TableCell align={'left'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', position: 'sticky', left: '100px', zIndex: 2, minWidth: '80px', maxWidth: '80px' }}>
        {block?.blockArea || 0}
      </TableCell>
      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: '60px', maxWidth: '60px' }}>
        {rotation}
      </TableCell>
      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: '80px', maxWidth: '80px' }}>
        {fixedTwoNum(rowStateData?.physicalVolume || 0) || 0}
      </TableCell>
      {__MONTHS__.map((month, monthIndex) => {
        const monthIndexPlusOne = monthIndex + 1
        const thisMonthData = (rowStateData?.dataEveryMonth || []).find((m: any) => m?.month === monthIndexPlusOne)
        return (
          <React.Fragment key={month + index}>
            <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: "white", minWidth: '70px', maxWidth: '70px' }} className={'whitespace-nowrap'} key={month + '-kg'}>
              <CustomInputForTable
                onInputChange={(value) => onInputChange(value!, block!, monthIndexPlusOne!, index!, 'kg')}
                onBulkPaste={(values, startIdx) => onBulkPaste(values, startIdx, monthIndexPlusOne, 'kg')}
                blockIndex={index}
                value={thisMonthData && thisMonthData?.qty}
                placeholder={'0'}
                type={'number'}
              />
            </TableCell>
            <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: 'white', minWidth: '70px', maxWidth: '70px' }} className={'whitespace-nowrap'} key={month + '-jjg'}>
              <CustomInputForTable
                onInputChange={(value) => onInputChange(value!, block!, monthIndexPlusOne!, index!, 'jjg')}
                onBulkPaste={(values, startIdx) => onBulkPaste(values, startIdx, monthIndexPlusOne, 'jjg')}
                blockIndex={index}
                value={thisMonthData && thisMonthData?.janjang}
                placeholder={'0'}
                type={'number'}
              />
            </TableCell>
            <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: '60px', maxWidth: '60px' }} className={'whitespace-nowrap'} key={month + '-bjr'}>
              {thisMonthData && (thisMonthData?.bjr) || 0}
            </TableCell>
            <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: '60px', maxWidth: '60px' }} className={'whitespace-nowrap'} key={month + '-yield'}>
              {thisMonthData && (thisMonthData?.yield) || 0}
            </TableCell>
          </React.Fragment>
        )
      })}
    </TableRow>
  )
})
const TableHeader: React.FC<ComponentProps> = React.memo((props) => {
  return (
    <TableHead>
      <TableRow>
        <TableCell align={'left'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', position: 'sticky', left: 0, zIndex: 3, minWidth: '100px', maxWidth: '100px' }} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'left'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', position: 'sticky', left: '100px', zIndex: 3, minWidth: '80px', maxWidth: '80px' }} className={'whitespace-nowrap'}>Luas (Ha)</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', minWidth: '60px', maxWidth: '60px' }} className={'whitespace-nowrap'}>Rotasi</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', minWidth: '80px', maxWidth: '80px' }} className={'whitespace-nowrap'}>Vol Fisik</TableCell>
        {__MONTHS__.map(m => (
          <TableCell key={m} colSpan={4} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', whiteSpace: "nowrap", minWidth: '260px' }}>{m}</TableCell>
        ))}
      </TableRow>
      <TableRow>
        {
          [...__MONTHS__, ...__MONTHS__, ...__MONTHS__, ...__MONTHS__]?.map((m, i) => {
            if ((i % 4 == 0)) {
              return <TableCell key={i} align="center" sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Kg</TableCell>
            }
            else if (i % 4 == 1) {
              return <TableCell key={i} align="center" sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>JJG</TableCell>
            }
            else if (i % 4 == 2) {
              return <TableCell key={i} align="center" sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>BJR</TableCell>
            }
            else {
              return <TableCell key={i} align="center" sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Yield</TableCell>
            }

          })
        }
      </TableRow>
    </TableHead>
  )
})

const HarvestingTable: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const [rowStates, setRowStates] = React.useState<RKTCreateEditStateType['step2FormData']>([])
  const [isLoadingBlocks, setIsLoadingBlocks] = React.useState(true)
  const blockList = useBlockList({ division: state.step1FormData?.divisionId })
  
  React.useEffect(() => {
    if (blockList !== undefined) {
      setIsLoadingBlocks(false)
    }
  }, [blockList])
  
  // Memoize expensive calculations
  const { activity, rotation } = useMemo(() => {
    const activiListNorm = props.db.ePlantation.baseAndNorm.listNormSubActivity?.data
    const foundActivity = (activiListNorm?.activity || []).find(a => a?.subActivity?.id === state.step1FormData?.subActivityId)
    return {
      activity: foundActivity,
      rotation: foundActivity?.rotation || 0
    }
  }, [props.db.ePlantation.baseAndNorm.listNormSubActivity?.data, state.step1FormData?.subActivityId])

  const handleRowInputChange = React.useCallback((value: string, block: BlockType, month: number, index: number, column: 'kg' | 'jjg') => {
    let valueNumber = value === "" ? 0 : Math.round(parseFloat(value) * 1000) / 1000
    if (valueNumber <= 0) {
      valueNumber = 0
    }
    setRowStates((prevRowsState) => {
      const blockIds = prevRowsState.map(r => r.blockId)
      if (blockIds.includes(block.id)) {
        return prevRowsState.map(rowState => {
          if (rowState.blockId === block.id) {
            const thisDataEveryMonth = rowState?.dataEveryMonth || []
            const monthIds = thisDataEveryMonth.map(d => d.month)
            const isBelowRotation = thisDataEveryMonth.filter(m => (m?.qty || 0) > 0).length < rotation
            const physicalVolumeValue = monthIds.includes(month) ?
              thisDataEveryMonth
                .filter(m => m.month !== month)
                .reduce((prev, current) => prev + (current?.qty || 0), 0) + (column == 'jjg' ? thisDataEveryMonth.find(d => d.month == month)?.qty || 0 : valueNumber)
              :
              (column == 'jjg' ? thisDataEveryMonth.find(d => d.month == month)?.qty || 0 : valueNumber) + thisDataEveryMonth.reduce((prev, current) => prev + (current?.qty || 0), 0)



            return {
              ...rowState,
              physicalVolume: isBelowRotation ? physicalVolumeValue : !monthIds.includes(month) ? thisDataEveryMonth
                .filter(m => m.month !== month)
                .reduce((prev, current) => prev + (current?.qty || 0), 0) : physicalVolumeValue,

              dataEveryMonth: (!monthIds.includes(month) && isBelowRotation) ?
                [...thisDataEveryMonth?.filter(m => (m?.qty || 0) > 0), column === 'kg' ? {
                  month: month,
                  qty: valueNumber,
                  bjr: fixedTwoNum(valueNumber / (thisDataEveryMonth.find((f) => f?.month === month)?.janjang || 1)),
                  yield: fixedTwoNum((valueNumber) / ((block?.blockArea || 1) * 1000)),
                  blockArea: block?.blockArea,
                } : {
                  month: month,
                  janjang: valueNumber,
                  bjr: fixedTwoNum((thisDataEveryMonth.find((f) => f?.month === month)?.qty || 0) / (valueNumber || 1)),
                  yield: fixedTwoNum(((thisDataEveryMonth.find((f) => f?.month === month)?.qty) || 0) / ((block?.blockArea || 1) * 1000)),
                  blockArea: block?.blockArea,
                }]
                :
                thisDataEveryMonth.filter(m => (m?.qty || 0) > 0)?.map(thisMonthData => {
                  if (month === thisMonthData?.month) {
                    return column === 'kg' ? {
                      ...thisMonthData,
                      qty: valueNumber,
                      bjr: fixedTwoNum(valueNumber / (thisDataEveryMonth.find((f) => f?.month === month)?.janjang || 1)),
                      yield: fixedTwoNum((valueNumber) / ((block?.blockArea || 1) * 1000)),
                      blockArea: block?.blockArea,
                    } : {
                      ...thisMonthData,
                      janjang: valueNumber,
                      bjr: fixedTwoNum((thisDataEveryMonth.find((f) => f?.month === month)?.qty || 0) / (valueNumber || 1)),
                      yield: fixedTwoNum(((thisDataEveryMonth.find((f) => f?.month === month)?.qty) || 0) / ((block?.blockArea || 1) * 1000)),
                      blockArea: block?.blockArea,
                    }
                  }
                  return thisMonthData
                })
            }
          }
          return rowState
        })

        // Init value
      } else {
        return [...prevRowsState, {
          blockId: block.id,
          rotation: rotation,
          blockArea: block?.blockArea,
          physicalVolume: column === 'jjg' ? 0 : valueNumber,
          dataEveryMonth: [column === 'kg' ? {
            month: month,
            qty: valueNumber,
          } : {
            month: month,
            janjang: valueNumber,
          }],
        }]
      }
    })

  }, [rotation]) // Dependencies untuk useCallback

  // Bulk paste handler from input field
  const handleBulkPasteFromInput = React.useCallback((values: string[], startIndex: number, month: number, column: 'kg' | 'jjg') => {
    values.forEach((value, index) => {
      const blockIndex = startIndex + index;
      if (blockList[blockIndex]) {
        handleRowInputChange(value, blockList[blockIndex], month, blockIndex, column);
      }
    });
  }, [blockList, handleRowInputChange]);

  // Handle imported data from file upload
  const handleDataImported = React.useCallback((importedData: Array<{blockCode: string, month: number, kg: number, jjg: number}>) => {
    // Group data by block code
    const dataByBlock = importedData.reduce((acc, item) => {
      if (!acc[item.blockCode]) {
        acc[item.blockCode] = []
      }
      acc[item.blockCode].push(item)
      return acc
    }, {} as Record<string, typeof importedData>)

    // Process each block's data
    Object.entries(dataByBlock).forEach(([blockCode, blockData]) => {
      const block = blockList.find(b => b.code === blockCode)
      if (!block) return

      const blockIndex = blockList.findIndex(b => b.code === blockCode)
      
      // Process each month's data for this block
      blockData.forEach(({ month, kg, jjg }) => {
        // First set kg
        if (kg > 0) {
          handleRowInputChange(kg.toString(), block, month, blockIndex, 'kg')
        }
        // Then set jjg with a small delay to ensure kg is processed first
        setTimeout(() => {
          if (jjg > 0) {
            handleRowInputChange(jjg.toString(), block, month, blockIndex, 'jjg')
          }
        }, 100)
      })
    })
  }, [blockList, handleRowInputChange])

  React.useEffect(() => {
    // Load data dari localStorage saat pertama kali mount
    const storageKey = `rkt_step2_${state.step1FormData?.divisionId}_${state.step1FormData?.subActivityId}`
    const savedData = localStorage.getItem(storageKey)
    if (savedData && !state.step2FormData) {
      try {
        const parsed = JSON.parse(savedData)
        setRowStates(parsed)
      } catch (e) {
        console.error('Failed to parse saved data:', e)
      }
    } else if (state.step2FormData) {
      setRowStates(state.step2FormData)
    }
  }, [state.step2FormData, state.step1FormData?.divisionId, state.step1FormData?.subActivityId])
  
  // Auto-save data setiap ada perubahan
  React.useEffect(() => {
    let isMounted = true
    const timer = setTimeout(() => {
      if (!isMounted) return
      
      const storageKey = `rkt_step2_${state.step1FormData?.divisionId}_${state.step1FormData?.subActivityId}`
      // Save to localStorage
      try {
        localStorage.setItem(storageKey, JSON.stringify(rowStates))
      } catch (e) {
        console.error('Failed to save to localStorage:', e)
      }
      
      // Save to context state
      // @ts-ignore
      setState((prevState: RKTCreateEditStateType): RKTCreateEditStateType => {
        return {
          ...prevState,
          step2FormData: rowStates,
        }
      })
    }, 1000) // Debounce 1000ms (dari 500ms)
    
    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [rowStates, setState, state.step1FormData?.divisionId, state.step1FormData?.subActivityId])
  
  // Clear localStorage saat unmount (user keluar dari halaman)
  React.useEffect(() => {
    return () => {
      // Hanya clear jika sudah submit (bisa ditambahkan flag di context)
      // Untuk sekarang, kita biarkan data tetap ada sampai user submit
    }
  }, [])



  return (
    <>
      {isLoadingBlocks ? (
        <TableSkeleton rows={10} columns={26} />
      ) : (
        <>
          {/* Upload Components Container - Limited width */}
          <Box sx={{ 
            mb: 3,
            maxWidth: '1200px', // Limit width regardless of parent
            width: '100%'
          }}>
            {/* File Upload Info Card - Same style as RKT Item above */}
            {
              blockList?.length > 0 &&
              <TableCard
                style={{ backgroundColor: 'rgba(255, 199, 39, 0.15)' }}
              >
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Import Data</Typography>
                  <Typography className={'font-semibold no-underline'} color={'#F0B10D'}>
                    File Upload untuk Kg dan JJG
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Total Blok</Typography>
                  <Typography className={'font-semibold no-underline'} color={'#F0B10D'}>
                    {blockList.length} blok tersedia
                  </Typography>
                </TableCardRow>
              </TableCard>
            }
            
            {/* File Upload Component */}
            <FileUploadHarvest 
              onDataImported={handleDataImported}
              blockList={blockList}
            />
            
            {/* Bulk Paste Info */}
            <Box sx={{ 
              mb: 2, 
              p: 1.5, 
              bgcolor: '#e3f2fd', 
              borderRadius: 1,
              border: '1px solid #bbdefb'
            }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                💡 <strong>Tip:</strong> Copy data dari Excel (satu kolom), lalu paste (Ctrl+V) langsung di input field manapun untuk auto-fill ke bawah
              </Typography>
            </Box>
          </Box>
          
          {/* Table Container - Separate container */}
          <Box sx={{ 
            width: '100%', 
            overflowX: 'auto',
            '& .MuiTableContainer-root': {
              maxWidth: '100%'
            }
          }}>
            {blockList?.length > 0 ?
              <TableContainer 
                component={Paper} 
                elevation={0} 
                sx={{ 
                  width: 'max-content',
                  minWidth: '100%',
                  maxHeight: '70vh',
                  overflowY: 'auto'
                }}
              >
                <Table 
                  aria-label="harvest table" 
                  size={'small'} 
                  sx={{ 
                    position: 'relative',
                    '& .MuiTableCell-root': {
                      padding: '4px 8px',
                      fontSize: '0.75rem'
                    }
                  }}
                >
                  <TableHeader {...props} />
                  <TableBody>
                    {blockList?.map((block: BlockType, index) => {
                      const thisBlockRowStateData = rowStates.find(r => r?.blockId === block.id)
                      return (
                        <BlockRow
                          key={'block-' + block.id + `_${index}`}
                          block={block}
                          index={index}
                          rotation={rotation}
                          rowStateData={thisBlockRowStateData}
                          onInputChange={handleRowInputChange}
                          onBulkPaste={handleBulkPasteFromInput}
                        />
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              :
              <Box sx={{ 
                textAlign: 'center', 
                py: 4,
                border: '1px dashed #ccc',
                borderRadius: 2,
                bgcolor: '#fafafa'
              }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                  Tidak Ada Data Blok
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Divisi yang dipilih tidak memiliki daftar blok
                </Typography>
              </Box>
            }
          </Box>

      <Box sx={{ my: 4 }}>
        <Navigation
          {...props}
          step={1}
          lengthBlock={blockList?.length > 0 ? true : false}
          onClickNext={() => {
            const valueStep2 = rowStates?.map(r => {
              const dataEveryMonth = r?.dataEveryMonth?.filter(res => res?.qty! > 0)
              const container: any = {}
              container.blockId = r?.blockId,
                container.dataEveryMonth = dataEveryMonth,
                container.physicalVolume = r?.physicalVolume
              container.rotation = r?.rotation
              return container
            })
            // @ts-ignore
            setState((prevState: RKTCreateEditStateType): RKTCreateEditStateType => {
              return {
                ...prevState,
                step2FormData: valueStep2,
              }
            })
          }}
          onClickPrev={() => {
            const valueStep2 = rowStates?.map(r => {
              const dataEveryMonth = r?.dataEveryMonth?.filter(res => res?.qty! > 0)
              const container: any = {}
              container.blockId = r?.blockId,
                container.dataEveryMonth = dataEveryMonth,
                container.physicalVolume = r?.physicalVolume
              container.rotation = r?.rotation
              return container
            })
            // @ts-ignore
            setState((prevState: RKTCreateEditStateType): RKTCreateEditStateType => {
              return {
                ...prevState,
                step2FormData: rowStates,
              }
            })
          }}
        />
      </Box>
        </>
      )}
    </>
  )
}

export default HarvestingTable