import { ComponentProps } from '@app/model/ComponentProps'
import React, { useContext, useEffect, useState } from 'react'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType, RKTCreateEditStateType, RowStateForTakeCaringTableType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import Paper from '@mui/material/Paper'
import { Box, TableHead, Typography } from '@mui/material'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import { useBlockList } from '@domain/redux/e-plantation/block/hook'
import { BlockType } from '@app/model/Block'
import * as _ from 'lodash'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import CustomInputForTable from '@presentation/screens/app/schedule/rkt/rkt/_components/CustomInputForTable'
import Navigation
  from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/Navigation'
import { fixedTwoNum } from '@app/presentation/utils/data'
import TableSkeleton from '@app/presentation/components/table-skeleton'
import FileUploadTakeCare from './FileUploadTakeCare'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'


const __MONTHS__ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const TableHeader = () => {
  return (
    <TableHead>
      <TableRow>
        <TableCell align={'left'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', position: 'sticky', left: 0, zIndex: 3, minWidth: '120px' }} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'left'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', position: 'sticky', left: '120px', zIndex: 3, minWidth: '120px' }} className={'whitespace-nowrap'}>Luas Blok (Ha)</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Rotasi</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Volume Fisik (Kg)</TableCell>
        {__MONTHS__.map(m => (
          <TableCell key={m} align={'center'} colSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }}>{m}</TableCell>
        ))}
      </TableRow>
      <TableRow>
        {[...__MONTHS__, ...__MONTHS__].map((m, i) => {
          const even = i % 2 === 0
          if (even) return <TableCell key={i} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Rotasi Ha</TableCell>
          return <TableCell key={i} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Total Ha</TableCell>
        })}
      </TableRow>
    </TableHead>
  )
}

const TakeCaringTable: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const [rowStates, setRowStates] = React.useState<RKTCreateEditStateType['step2FormData']>([])
  const [isLoadingBlocks, setIsLoadingBlocks] = React.useState(true)
  const blockList = useBlockList({ division: state.step1FormData?.divisionId })
  const activiListNorm = props.db.ePlantation.baseAndNorm.listNormSubActivity?.data
  const activity = (activiListNorm?.activity || []).find(a => a?.subActivity?.id === state.step1FormData?.subActivityId)
  const rotation = activity?.rotation || 0

  React.useEffect(() => {
    if (blockList !== undefined) {
      setIsLoadingBlocks(false)
    }
  }, [blockList])

  const handleRowInputChange = (value: string, block: BlockType, month: number, index: number) => {
    let numberValue = value === "" ? 0 : Math.round(parseFloat(value) * 1000) / 1000
    if (numberValue <= 0) {
      numberValue = 0
    } else {
      numberValue = 1
    }
    updateRowState(numberValue, block, month, 'rotation')
  }

  const handleTotalHaInputChange = (value: string, block: BlockType, month: number, index: number) => {
    const numberValue = value === "" ? 0 : Math.round(parseFloat(value) * 1000) / 1000
    const maxValue = block?.blockArea || 0
    const finalValue = numberValue > maxValue ? maxValue : (numberValue < 0 ? 0 : numberValue)
    updateRowState(finalValue, block, month, 'totalHa')
  }

  const updateRowState = (inputValue: number, block: BlockType, month: number, inputType: 'rotation' | 'totalHa') => {
    const blockArea = block?.blockArea || 0
    const rotationValue = inputType === 'rotation' ? inputValue : (inputValue > 0 ? 1 : 0)
    const totalHaValue = inputType === 'totalHa' ? inputValue : (inputValue > 0 ? blockArea : 0)

    setRowStates((prevRowStates) => {
      const blockIds = prevRowStates.map(r => r.blockId)

      // Update current values
      if (blockIds.includes(block.id)) {
        return prevRowStates.map(rowState => {
          if (rowState?.blockId === block.id) {
            const thisDataEveryMonth = rowState?.dataEveryMonth || []
            const monthIds = thisDataEveryMonth.map(d => d.month)
            const belowRotation = (thisDataEveryMonth.filter(m => ((m?.qty || 0) > 0) && m.month !== month)
              ?.reduce((prev, cur) => prev + (cur?.qty || 0), 0) + rotationValue)
            const isBelowRotation = (belowRotation <= rotation) && (belowRotation > 0)
            
            const updatedPhysicalVolume1 = (monthIds.includes(month)) ?
              totalHaValue +
              thisDataEveryMonth
                .filter(m => (m.month !== month) && ((m?.qty || 0) > 0))
                .reduce((prev, current) => prev + (current?.totalHa || 0), 0)
              : totalHaValue + thisDataEveryMonth?.filter(m => (m.month !== month) && ((m?.qty || 0) > 0)).reduce((prev, current) => prev + (current?.totalHa || 0), 0)

            const updatedPhysicalVolume2 = parseFloat(updatedPhysicalVolume1.toFixed(4))
            
            return {
              ...rowState,
              physicalVolume: belowRotation <= rotation ? updatedPhysicalVolume2 : thisDataEveryMonth
                .filter(m => m.month !== month)
                .reduce((prev, current) => prev + (current?.totalHa || 0), 0),
              dataEveryMonth: (!monthIds.includes(month) && isBelowRotation) && (rotationValue > 0) ?
                [...thisDataEveryMonth?.filter(m => (m?.qty || 0) > 0), {
                  month: month,
                  qty: rotationValue,
                  totalHa: isBelowRotation ? totalHaValue : 0,
                }]
                :
                rotation === 1 ?
                  thisDataEveryMonth?.filter(m => ((m?.qty || 0) > 0) && (rotationValue > 0))?.map(thisMonth => {
                    if (month === thisMonth?.month) {
                      return {
                        ...thisMonth,
                        qty: isBelowRotation ? rotationValue : 0,
                        totalHa: isBelowRotation && (rotationValue > 0) ? totalHaValue : 0,
                      }
                    }
                    return thisMonth
                  })
                  :
                  thisDataEveryMonth?.map(thisMonth => {
                    if (month === thisMonth?.month) {
                      return {
                        ...thisMonth,
                        qty: isBelowRotation ? rotationValue : 0,
                        totalHa: isBelowRotation && (rotationValue > 0) ? totalHaValue : 0,
                      }
                    }
                    return thisMonth
                  })
            }
          }
          return rowState
        })
      }

      // Init current value
      return [...prevRowStates, {
        blockId: block.id,
        rotation: rotation,
        physicalVolume: totalHaValue,
        dataEveryMonth: [{
          month: month,
          qty: rotationValue,
          totalHa: totalHaValue,
        }]
      }]
    })
  }

  const handleBulkPaste = React.useCallback((values: string[], startIndex: number, month: number, column: 'rotation' | 'totalHa') => {
    values.forEach((value, index) => {
      const blockIndex = startIndex + index
      if (blockList[blockIndex]) {
        if (column === 'rotation') {
          handleRowInputChange(value, blockList[blockIndex], month, blockIndex)
        } else {
          handleTotalHaInputChange(value, blockList[blockIndex], month, blockIndex)
        }
      }
    })
  }, [blockList, handleRowInputChange, handleTotalHaInputChange])

  // Handle imported data from file upload
  const handleDataImported = React.useCallback((importedData: Array<{blockCode: string, month: number, totalHa: number}>) => {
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
      blockData.forEach(({ month, totalHa }) => {
        // Set total ha directly
        if (totalHa > 0) {
          handleTotalHaInputChange(totalHa.toString(), block, month, blockIndex)
        }
      })
    })
  }, [blockList, handleTotalHaInputChange])

  function disableRotation(index: number, rotation: number, listEveryMonth: any) {
    if (blockList?.length > 0) {
      if (rotation === 1) {
        if (listEveryMonth?.length === 1) {
          if (listEveryMonth[0]?.month === index) {
            return false
          } else {
            true
          }
        } else {
          return false
        }
      } else if (rotation === 2) {
        // if (index === 1) {
        //   return false
        // } else if (index === 7) {
        //   return false
        // } else {
        //   return true
        // }
        return false
      } else if (rotation === 3) {
        // if (index === 1) {
        //   return false
        // } else if (index === 5) {
        //   return false
        // } else if (index === 9) {
        //   return false
        // } else {
        //   return true
        // }
        return false
      } else if (rotation === 4) {
        // if (index === 1) {
        //   return false
        // } else if (index === 4) {
        //   return false
        // } else if (index === 7) {
        //   return false
        // } else if (index === 10) {
        //   return false
        // } else {
        //   return true
        // }
        return false
      } else if (rotation === 6) {
        // if (index === 1) {
        //   return false
        // } else if (index === 3) {
        //   return false
        // } else if (index === 5) {
        //   return false
        // } else if (index === 7) {
        //   return false
        // } else if (index === 9) {
        //   return false
        // } else if (index === 11) {
        //   return false
        // } else {
        //   return true
        // }
        return false
      } else {
        return false
      }
    }
    return true
  }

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
                style={{ backgroundColor: 'rgba(76, 175, 80, 0.15)' }}
              >
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Import Data</Typography>
                  <Typography className={'font-semibold no-underline'} color={'#4CAF50'}>
                    File Upload untuk Total Ha
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Total Blok</Typography>
                  <Typography className={'font-semibold no-underline'} color={'#4CAF50'}>
                    {blockList.length} blok tersedia
                  </Typography>
                </TableCardRow>
              </TableCard>
            }
            
            {/* File Upload Component */}
            <FileUploadTakeCare 
              onDataImported={handleDataImported}
              blockList={blockList}
            />
            
            {/* Bulk Paste Info */}
            <Box sx={{ 
              mb: 2, 
              p: 1.5, 
              bgcolor: '#e8f5e8', 
              borderRadius: 1,
              border: '1px solid #c8e6c9'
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
                  aria-label="take care table" 
                  size={'small'} 
                  sx={{ 
                    position: 'relative',
                    '& .MuiTableCell-root': {
                      padding: '4px 8px',
                      fontSize: '0.75rem'
                    }
                  }}
                >
                <TableHeader />
                <TableBody>
                  {blockList.map((block: BlockType, index) => {
                    // const months = rowStates[index] ? Object.values(rowStates[index]) : []
                    const thisBlockData = rowStates.find(r => r?.blockId === block.id)

                    return (
                      <TableRow key={'block-' + block.id + `_${index}`}>
                        <TableCell align={'left'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', position: 'sticky', left: 0, zIndex: 2, minWidth: '120px' }} className={'whitespace-nowrap'}>
                          {block?.code || '-'}
                        </TableCell>
                        <TableCell align={'left'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', position: 'sticky', left: '120px', zIndex: 2, minWidth: '120px' }}>
                          {block?.blockArea || 0}
                        </TableCell>
                        <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                          {rotation}
                        </TableCell>
                        <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                          {fixedTwoNum(thisBlockData?.physicalVolume || 0)}
                        </TableCell>
                        { /* January */}
                        {__MONTHS__.map((month, monthIndex) => {
                          const monthIndexPlusOne = monthIndex + 1
                          const thisMonthData = (thisBlockData?.dataEveryMonth || []).find(m => m?.month === monthIndexPlusOne)

                          return (
                            <React.Fragment key={month + index}>
                              <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: "white" }} className={'whitespace-nowrap'} key={month + '-rotasiHa'}>
                                <CustomInputForTable
                                  onInputChange={(value) => handleRowInputChange(value, block, monthIndexPlusOne, index)}
                                  onBulkPaste={(values, startIdx) => handleBulkPaste(values, startIdx, monthIndexPlusOne, 'rotation')}
                                  blockIndex={index}
                                  value={thisMonthData && thisMonthData?.qty}
                                  placeholder={disableRotation(monthIndexPlusOne, rotation, (thisBlockData?.dataEveryMonth || 0)) ? '-' : 'eg. 0'}
                                  type={'number'}
                                  disabled={disableRotation(monthIndexPlusOne, rotation, (thisBlockData?.dataEveryMonth || 0))}
                                />
                              </TableCell>
                              <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: 'white' }} className={'whitespace-nowrap'} key={month + '-totalHa'}>
                                <CustomInputForTable
                                  onInputChange={(value) => handleTotalHaInputChange(value, block, monthIndexPlusOne, index)}
                                  onBulkPaste={(values, startIdx) => handleBulkPaste(values, startIdx, monthIndexPlusOne, 'totalHa')}
                                  blockIndex={index}
                                  value={thisMonthData && thisMonthData?.totalHa}
                                  placeholder={disableRotation(monthIndexPlusOne, rotation, (thisBlockData?.dataEveryMonth || 0)) ? '-' : 'eg. 0'}
                                  type={'number'}
                                  disabled={disableRotation(monthIndexPlusOne, rotation, (thisBlockData?.dataEveryMonth || 0))}
                                />
                              </TableCell>
                            </React.Fragment>
                          )
                        })}

                      </TableRow>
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
                step2FormData: valueStep2,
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

export default TakeCaringTable