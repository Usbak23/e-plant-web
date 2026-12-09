import React, { useState, Fragment, ChangeEvent, MouseEvent, useContext } from 'react'
import { ComponentProps } from '@app/model/ComponentProps';
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TableCard from '@app/presentation/components/table-card';
import { Theme } from '@mui/material/styles'
import makeStyles from "@mui/styles/makeStyles";
import { Button, IconButton, TableContainer, TableHead, TableCell, TableBody, TableRow, Table } from '@mui/material';
import SearchBox from '@app/presentation/components/search-box';
import { rupiah } from '@app/presentation/utils/data';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import Paper from '@mui/material/Paper'
import CreateOrEditBasisHarianRawat from '../../create-edit-component/create-edit-basis-harian-rawat';
import WagesTableContextThirdVersion, { WagesTableContextThirdVersionType } from '../../../contextV3';
import { BaseEmployeeWagesFormCreateThirdVersionType, BoronganBaseRawatDetailType, DailyBaseRawatDetailType } from '@app/model/BaseAndNorm';
import CreateOrEditBasisBoronganRawat from '../../create-edit-component/create-edit-basis-borongan-rawat';
import { useUomOptions } from '@domain/redux/e-plantation/master/hook';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';



const useStyles = makeStyles((theme: Theme) => ({
  Header: {
    padding: theme.spacing(3),
    display: 'flex',
    flexDirection: 'column'
  },
  itemCenters: {
    display: 'flex',
    'align-items': 'center',
    justifyContent: 'space-between'
  },
  flexRow: {
    display: 'flex',
    'align-items': 'center',
    'flex-direction': 'row'
  },
  createComp: {
    width: '300px',
    height: '36px',
    borderRadius: '6px',
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  customIcon: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
    display: 'none !important'
  },
  searchBar: {
    display: 'flex',
    justifyContent: 'center',
    paddingRight: theme.spacing(3),
    margin: '12px 0 18px 0'
  },
  tableRow: { borderWidth: 0.5, borderColor: "#E5E5E5", borderLeft: 0, borderRight: 0 },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

}))

const CreateBoronganRawatButton: React.FC<ComponentProps & {
  title: string,
  value: number,
  listOfUpahBasisBoronganRawat: BoronganBaseRawatDetailType[],
  setListOfUpahBasisBoronganRawat: (params: BoronganBaseRawatDetailType[]) => void
}> = props => {
  const openCloseState = useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        {`${props.title}`}
      </Button>
      <CreateOrEditBasisBoronganRawat
        {...props}
        listOfUpahBasisBoronganRawat={props.listOfUpahBasisBoronganRawat || []}
        setListOfUpahBasisBoronganRawat={props.setListOfUpahBasisBoronganRawat}
        openCloseState={openCloseState}
        callback={() => { }}
      />
    </>
  )
}



const SearchBasisBorongan: React.FC<ComponentProps & { onSearch: Function }> = props => {
  const c = useStyles()
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    props.onSearch && props.onSearch(event.target.value)
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
  }

  return (
    <SearchBox
      isBasisTakeCare={true}
      className={c.customIcon}
      onInputChange={handleChange}
      onClickSearch={handleSearch}
    />
  )
}

const TakeCareTabWage: React.FC<ComponentProps> = (props) => {
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const [open, setOpen] = useState(false)
  const createError = props.db.ePlantation.baseAndNorm.createBaseEmployeeWages.error

  const q = props?.router?.query as { organizationId: string, year: string }

  const c = useStyles()
  const oldWage = props?.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data?.rawat?.dailyBaseRawat &&
    props?.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data?.rawat?.dailyBaseRawat?.length > 0 &&
    props?.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data?.rawat?.dailyBaseRawat[0]?.wages != undefined ?
    props?.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data?.rawat?.dailyBaseRawat[0]?.wages : 0
  const context3v = useContext<WagesTableContextThirdVersionType>(WagesTableContextThirdVersion)
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const [openEditBasisMinimum, setOpenEditBasisMinimum] = useState(false)
  const [selectedEditRow, setSelectedEditRow] = useState<DailyBaseRawatDetailType[]>()
  const [openEditBasisBorongan, setOpenEditBasisBorongan] = useState(false)
  const [selectedEditBasisBoroganRow, setSelectedEditBasisBoroganRow] = useState<any>()
  const dataHarianRawat = context3v?.state?.params?.rawat?.dailyBaseRawat || [{ id: '', idLocal: '', wages: 0 }]

  const dataArrBorongan = context3v?.state?.params?.rawat?.boronganBaseRawat
  const [searchValue, setSearchValue] = useState<string>('')

  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }

  const handleCloseDialogSubmit = () => {
    props?.dispatch.ePlantation.baseAndNorm.clearStateCreateBaseEmployeeWages()
    setOpen(false)
  }

  const updateStateBasisBoronganRawat = (params: BoronganBaseRawatDetailType[]) => {
    context3v?.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state?.params,
        rawat: {
          ...context3v?.state.params?.rawat,
          boronganBaseRawat: params
        },
      }
    })
  }

  const updateStateDailyRawat = (params: DailyBaseRawatDetailType[]) => {
    context3v?.updateContext({
      ...context3v?.state,
      params: {
        ...context3v?.state?.params,
        rawat: {
          ...context3v?.state?.params?.rawat,
          dailyBaseRawat: params
        }
      }
    })
  }

  const constructPayload = () => {
    //will only generate for panen
    const prePayload = context3v?.state?.params?.rawat
    let harianRawat = prePayload?.dailyBaseRawat || []
    harianRawat = harianRawat.map(harianRwt => {
      return {
        ...harianRwt,
        id: harianRwt.idLocal == harianRwt?.id ? '' : harianRwt?.id,

      }
    })


    let boronganRawat = prePayload?.boronganBaseRawat || []
    boronganRawat = boronganRawat.map(b => {
      return {
        ...b,
        id: b.idLocal == b?.id ? '' : b?.id,
        uomId: b.uomId || b.uom?.id,
        subActivityId: b.subActivityId || b.subActivity?.id
      }
    })
    const form: BaseEmployeeWagesFormCreateThirdVersionType = {
      organizationId: q?.organizationId,
      year: q.year,
      isPanen: false,
      boronganBaseRawat: boronganRawat,
      dailyBaseRawat: harianRawat
    }
    return form
  }

  async function getDetailWages() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getBaseEmployeeWagesDetail({ organizationId: q?.organizationId, year: parseInt(q?.year) })
  }

  const reAssignFromResponse = () => {
    context3v?.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state?.params,
        // @ts-ignore
        rawat: {
          ...context3v?.state.params?.rawat,
          boronganBaseRawat: props.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data?.rawat?.boronganBaseRawat || [],
          dailyBaseRawat: props.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data?.rawat?.dailyBaseRawat || []
        },
      }
    })
  }

  const submitBasisUpahKaryawanRawat = () => {
    const finalPayload = constructPayload()
    // console.log('FINAL PAYLOAD:', JSON.stringify(finalPayload))
    try {
      props?.dispatch?.ePlantation?.baseAndNorm?.createBaseEmployeeWages(finalPayload)
        .unwrap()
        .then(r => {
          setSuccess(true)
          getDetailWages().then(res => {
            reAssignFromResponse()
          })

        })
        .catch(e => {
          setError(true)
        })
    } catch (e) {
      console.log('Error:', e)
      setError(true)
    }
  }

  return (
    <Fragment>
      <div style={{ padding: '0 6px 6px 6px' }} >
        <Grid container spacing={2} className={'my-3 border-black-primary'} >
          <Grid item xs={12} lg={12} style={{ border: '1px solid #D9D9D9', borderRadius: 8, }}>
            <div className={c.Header}>
              <div className={c.itemCenters}>
                <div className={c.flexRow}>
                  <Typography variant="h3" fontStyle={'normal'} fontWeight={'700px'}>
                    {"Basis Harian"}
                  </Typography>
                </div>
              </div>
            </div>
            <div className={c.searchBar}>
              <TableCard
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'white', boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.15)' }}
              >
                <Box sx={{ flex: 1 }}>
                  Upah Minimum Harian (Rp/HK):
                </Box>
                <Box sx={{ flex: 3 }}>
                  {rupiah.format(dataHarianRawat[0]?.wages || 0)}
                </Box>
                {
                  Boolean(access?.master?.baseAndNormManage) && (
                    <Box>
                    <div className='center'>
                      <IconButton
                        
                        onClick={() => {
                          setSelectedEditRow(dataHarianRawat)
                          setOpenEditBasisMinimum(true)
                        }}
                      >
                        <CreateOutlinedIcon />
                      </IconButton>
                    </div>
                  </Box>
                  )
                }

              </TableCard>
            </div>
          </Grid>
        </Grid>
        <Grid container spacing={2} className={'my-3 border-black-primary'} >
          <Grid item xs={12} lg={12} style={{ border: '1px solid #D9D9D9', borderRadius: 8, }}>
            <div className={c.searchBar}>
              <SearchBasisBorongan {...props} onSearch={(v: string) => {
                setSearchValue(v)
              }} />
            </div>
            <div className={c.Header}>
              <div className={c.itemCenters}>
                <div className={c.flexRow}>
                  <Typography variant="h3" fontStyle={'normal'} fontWeight={'700px'}>
                    {"Basis Borongan"}
                  </Typography>
                </div>
                {
                  Boolean(access?.master?.baseAndNormManage) && (
                    <CreateBoronganRawatButton
                    listOfUpahBasisBoronganRawat={dataArrBorongan || []}
                    setListOfUpahBasisBoronganRawat={updateStateBasisBoronganRawat}
                    title="Tambah Basis"
                    value={1} {...props} />
                  )
                }

              </div>
            </div>
            <div style={{ display: 'grid', overflow: 'auto', marginRight: '14px' }}>
              {/* @ts-ignore */}
              <TableContainer style={{ marginBottom: 20, marginTop: 20, paddingRight: '12px' }} components={{ Container: props => <Paper {...props} elevation={0} /> }} >
                <Table size="small" aria-label="simple table" style={{ position: "relative" }}>
                  <TableHead>
                    <TableRow sx={{ background: '#E5E5E5', marginTop: 20 }}>
                      <TableCell align="center" className={c.th} rowSpan={2}>Sub Aktivitas</TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>Satuan</TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>Biaya Rawat/Satuan</TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2} >Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {
                      dataArrBorongan?.filter((data) => {
                        if (searchValue) {
                          return data.subActivity?.name?.toLowerCase().includes(searchValue?.toLowerCase()) && !Boolean(data?.deletedAt)
                        }
                        return !Boolean(data?.deletedAt)

                      }).map((row, index) => {
                        return (
                          <TableRow
                            key={row?.id + `${index}`}
                            sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}>
                            <TableCell className={c.td} component="th" scope="row">
                              {
                                row?.subActivity?.name || '-'
                              }
                            </TableCell>
                            <TableCell className={c.td} component="th" scope="row">
                              {
                                row?.uom?.name || '-'
                              }
                            </TableCell>
                            <TableCell className={c.td} component="th" scope="row">
                              {rupiah.format(row?.maintenanceCost || 0)}
                            </TableCell>
                            <TableCell className={c.td}>
                              <div className="flex">
                                <div style={{ flex: 1 }}>
                                  <IconButton
                                    disabled={!Boolean(access?.master?.baseAndNormManage)}
                                    onClick={async () => {
                                      setOpenEditBasisBorongan(true)
                                      setSelectedEditBasisBoroganRow(row)
                                    }}
                                  >
                                    <CreateOutlinedIcon />
                                  </IconButton>
                                </div>
                                <div style={{ flex: 1 }}>
                                  <IconButton                                     
                                    disabled={!Boolean(access?.master?.baseAndNormManage)} 
                                    onClick={() => {
                                    const indexToDelete = dataArrBorongan?.findIndex((e) => (e?.id == row?.id))
                                    if (indexToDelete != -1 && indexToDelete != undefined) {
                                      if (dataArrBorongan && dataArrBorongan[indexToDelete].idLocal) {
                                        const filterData = dataArrBorongan?.filter((e) => e?.id !== row?.id)
                                        updateStateBasisBoronganRawat(filterData)
                                      } else {
                                        const duplicates = [...dataArrBorongan?.map(vx => ({ ...vx })) || []]
                                        duplicates[indexToDelete]['deletedAt'] = true
                                        updateStateBasisBoronganRawat(duplicates)
                                      }
                                    }

                                  }}>
                                    <DeleteOutlineOutlinedIcon />
                                  </IconButton>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    }
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
        </Grid>
        {access?.master?.baseAndNormManage &&
          <div className={'flex-col md:flex-row flex'}>
            <div className={'flex-grow'} />
            <Button sx={{
              background: "#24272B", '&:hover': {
                background: '#24272B'
              }
            }}
              onClick={() => {
                setOpen(true)
              }}>
              {'Simpan Basis Upah Karyawan (Rawat)'}
            </Button>
          </div>
        }
      </div>
      <CreateOrEditBasisHarianRawat
        {...props}
        setOnUpdateDailyRawat={updateStateDailyRawat}
        isEdit={true}
        openCloseState={[openEditBasisMinimum, setOpenEditBasisMinimum]}
        initEditValue={selectedEditRow || [{ id: '', idLocal: '', wages: 0 }]}
        callback={() => { }}
      />
      <CreateOrEditBasisBoronganRawat
        {...props}
        listOfUpahBasisBoronganRawat={dataArrBorongan || []}
        setListOfUpahBasisBoronganRawat={updateStateBasisBoronganRawat}
        isEdit={true}
        openCloseState={[openEditBasisBorongan, setOpenEditBasisBorongan]}
        initEditValue={selectedEditBasisBoroganRow!}
        callback={() => { setSelectedEditBasisBoroganRow(null) }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={`Anda yakin ingin simpan perubahan?`}
        onClickOuterDialog={() => { }}
        primaryButtonProps={{
          label: 'Yakin',
          onClick: () => {
            submitBasisUpahKaryawanRawat()
            setOpen(false)
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleCloseDialogSubmit,
        }}
      />
      <ConfirmationDialog
        open={Boolean(error)}
        title={createError?.message || 'Error'}
        variant={createError?.severity || 'error'}
        onClickOuterDialog={() => {
          setError(false)
          handleCloseDialogSubmit()
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setError(false)
            handleCloseDialogSubmit()
            if ((createError?.code === 403) || (createError?.message === "you're not allowed to access")) {
              props?.router?.replace("/404")
            }
          }
        }}
      />
      <ConfirmationDialog
        open={success}
        title={'Basis Upah Karyawan berhasil disimpan!'}
        variant={'success'}
        onClickOuterDialog={() => {
          setSuccess(false)
          handleCloseDialogSubmit()
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setSuccess(false)
            handleCloseDialogSubmit()
          }
        }}
      />
    </Fragment>
  )
}

export default TakeCareTabWage