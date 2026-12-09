import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import { TableState } from '@domain/utils/hooks/material-table'
import React, { useEffect, useState } from 'react'
import { RktPagingParams, RktType } from '@app/model/Rkt'
import RktTableContext from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/context'
import { createQueryTable, useRefreshTable } from '@domain/utils/hooks/material-table'
import { getRktPaging } from '@domain/redux/e-plantation/rkt/actions'
import Table from '@components/table'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Link from '@components/link'
import routes from '@presentation/Routes'
import { fixedTwoNum } from '@presentation/utils/data'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import { useContext } from 'react'
import { RktTableContextType } from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/context'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { getRoleGradeName } from '@presentation/utils/roleGrade'

const useStyles = makeStyles(() => ({
  subContent: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  approveButton: {
    backgroundColor: '#66BB6A',
    color: 'white',
    '&:hover': {
      backgroundColor: '#4CAF50'
    }
  },
  rejectButton: {
    backgroundColor: '#EF5350',
    color: 'white',
    '&:hover': {
      backgroundColor: '#F44336'
    }
  }
}))

const rktUserCreated = (name?: string, nip?: string, nameCategory?: string): string => {
  if (name && nip && nameCategory) {
    return [name, nip, nameCategory].join(' - ')
  } else if (name && nip) {
    return [name, nip].join(' - ')
  }
  return ' - '
}

const ApprovalButtons: React.FC<ComponentProps & { data: RktType }> = ({ data, ...props }) => {
  const classes = useStyles()
  const [openApprove, setOpenApprove] = useState(false)
  const [openReject, setOpenReject] = useState(false)
  const [openSuccess, setOpenSuccess] = useState(false)
  const [openError, setOpenError] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const context = useContext<RktTableContextType>(RktTableContext)

  // Don't show buttons if RKT is already processed
  if (data.status !== 'draft') {
    return (
      <Typography variant="body2" color="textSecondary">
        Status: {data.status === 'publish' ? 'Disetujui' : data.status === 'rejected' ? 'Ditolak' : data.status}
      </Typography>
    )
  }

  const handleApprove = async () => {
    try {
      await props.dispatch.ePlantation.rkt.approveRkt({ id: data.id }).unwrap()
      setSuccessMessage('RKT berhasil disetujui!')
      setOpenSuccess(true)
      setOpenApprove(false)
      refreshTable()
    } catch (e: any) {
      console.error('Error approving RKT:', e)
      setErrorMessage(e?.message || 'Gagal menyetujui RKT')
      setOpenError(true)
      setOpenApprove(false)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setErrorMessage('Alasan penolakan harus diisi')
      setOpenError(true)
      return
    }
    
    try {
      await props.dispatch.ePlantation.rkt.rejectRkt({ id: data.id, notes: rejectReason }).unwrap()
      setSuccessMessage('RKT berhasil ditolak!')
      setOpenSuccess(true)
      setOpenReject(false)
      setRejectReason('')
      refreshTable()
    } catch (e: any) {
      console.error('Error rejecting RKT:', e)
      setErrorMessage(e?.message || 'Gagal menolak RKT')
      setOpenError(true)
      setOpenReject(false)
    }
  }

  const refreshTable = () => {
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
    })
  }

  return (
    <>
      <Button
        variant="contained"
        size="small"
        className={classes.approveButton}
        onClick={() => setOpenApprove(true)}
        sx={{ mr: 1 }}
      >
        Setujui
      </Button>
      <Button
        variant="contained"
        size="small"
        className={classes.rejectButton}
        onClick={() => setOpenReject(true)}
      >
        Tolak
      </Button>

      <ConfirmationDialog
        open={openApprove}
        variant="warning"
        title="Setujui RKT"
        message="Anda yakin ingin menyetujui RKT ini?"
        onClickOuterDialog={() => setOpenApprove(false)}
        primaryButtonProps={{
          label: 'Setujui',
          onClick: handleApprove
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpenApprove(false)
        }}
      />

      <Dialog
        open={openReject}
        onClose={() => {
          setOpenReject(false)
          setRejectReason('')
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 1, 
          fontSize: '1.25rem', 
          fontWeight: 600,
          color: '#d32f2f',
          borderBottom: '1px solid #f5f5f5'
        }}>
          ⚠️ Tolak RKT
        </DialogTitle>
        <DialogContent sx={{ pt: 3, pb: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
              Detail RKT:
            </Typography>
            <Box sx={{ 
              p: 2, 
              bgcolor: '#f8f9fa', 
              borderRadius: 1,
              border: '1px solid #e9ecef'
            }}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Sub Aktivitas:</strong> {data?.subActivity?.name || '-'}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Organisasi:</strong> {data?.organization?.name || '-'}
              </Typography>
              <Typography variant="body2">
                <strong>Divisi:</strong> {data?.division?.name || '-'}
              </Typography>
            </Box>
          </Box>
          
          <Typography variant="body1" sx={{ mb: 2, color: '#666' }}>
            Anda yakin ingin menolak RKT ini? Tindakan ini tidak dapat dibatalkan.
          </Typography>
          
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Alasan Penolakan *"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Jelaskan alasan penolakan secara detail..."
            required
            variant="outlined"
            error={rejectReason.trim() === '' && openReject}
            helperText={rejectReason.trim() === '' && openReject ? 'Alasan penolakan wajib diisi' : `${rejectReason.length}/500 karakter`}
            inputProps={{ maxLength: 500 }}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#d32f2f'
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#d32f2f'
                }
              },
              '& .MuiInputLabel-root.Mui-focused': {
                color: '#d32f2f'
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
          <Button
            onClick={() => {
              setOpenReject(false)
              setRejectReason('')
            }}
            variant="outlined"
            sx={{ 
              minWidth: 100,
              borderColor: '#ccc',
              color: '#666',
              '&:hover': {
                borderColor: '#999',
                bgcolor: '#f5f5f5'
              }
            }}
          >
            Batal
          </Button>
          <Button
            onClick={handleReject}
            disabled={!rejectReason.trim()}
            variant="contained"
            sx={{
              minWidth: 100,
              bgcolor: '#d32f2f',
              '&:hover': {
                bgcolor: '#b71c1c'
              },
              '&:disabled': {
                bgcolor: '#ccc'
              }
            }}
          >
            Tolak RKT
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmationDialog
        open={openSuccess}
        variant="success"
        title={successMessage}
        onClickOuterDialog={() => {
          setOpenSuccess(false)
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setOpenSuccess(false)
          }
        }}
      />

      <ConfirmationDialog
        open={openError}
        variant="error"
        title="Error"
        message={errorMessage}
        onClickOuterDialog={() => setOpenError(false)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => setOpenError(false)
        }}
      />
    </>
  )
}

const RKTApprovalTable: React.FC<ComponentProps> = (props) => {
  const context = useContext<RktTableContextType>(RktTableContext)
  const classes = useStyles()

  const query = createQueryTable<RktType, RktPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort,
    pendingApproval: 'true', // Only show RKTs pending for current user
    subActivity: context.state.params?.subActivity
  }, getRktPaging)

  return (
    <Table
      Context={RktTableContext}
      data={query}
      columns={[
        {
          render(row: RktType) {
            return (
              <>
                <Box className={'mb-4'} />
                <TableCard style={{ display: 'flex', justifyContent: 'space-between' }}>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Sub Aktivitas</Typography>
                  <Link 
                    href={routes.getOrganizationRKTDetailUrl(row?.organization?.id, row?.id)} 
                    className={'font-semibold no-underline'} 
                    color={'#F0B10D'}
                  >
                    {row?.subActivity?.name || '-'}
                  </Link>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Organisasi</Typography>
                  <Typography className={classes.subContent}>{row?.organization?.name || '-'}</Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Divisi</Typography>
                  <Typography className={classes.subContent}>{row?.division?.name || '-'}</Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Volume Fisik Rencana</Typography>
                  <Typography className={classes.subContent}>{fixedTwoNum(row?.physicalPlanVolume || 0) || '-'}</Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Pembuat</Typography>
                  <Typography className={classes.subContent}>
                    {rktUserCreated(row?.user?.name, row?.user?.nip, row?.user?.role?.name) || '-'}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Typography variant={'subtitle2'}>Tanggal Pembuatan</Typography>
                  <Typography className={classes.subContent}>
                    {row?.createdAt ? new Date(row.createdAt).toLocaleDateString('id-ID', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    }) : '-'}
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Box className={'flex'}>
                    <div className={'flex-grow'} />
                  </Box>
                </TableCardRow>
                <TableCardRow col={2}>
                  <Box className={'flex'}>
                    <div className={'flex-grow'} />
                    <ApprovalButtons {...props} data={row} />
                  </Box>
                </TableCardRow>
                </TableCard>
              </>
            )
          }
        }
      ]}
    />
  )
}

const SearchRKTApproval: React.FC<ComponentProps> = props => {
  const context = useContext<RktTableContextType>(RktTableContext)
  const refreshTable = useRefreshTable(RktTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    { label: 'Sub Aktivitas', value: null },
  ])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        subActivity: (activeLabel === 'Sub Aktivitas') || (activeLabel === '') ? event.target.value : '',
      }
    })
  }

  const handleSearch = () => {
    refreshTable()
  }

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      advancedSearches={advancedSearches}
      onHitEnter={(event) => {
        const value = (event?.target as HTMLInputElement)?.value
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Sub Aktivitas') {
              return { ...advanced, value }
            }
            return advanced
          }))
        }
      }}
      onChangeLabel={(label) => setActiveLabel(label)}
      onClickDeleteChip={(current) => {
        setAdvancedSearches((searches) => searches.map((search) => {
          if (search.label === current.label) {
            return { ...search, value: null }
          }
          return search
        }))
        setActiveLabel('')
        setTimeout(refreshTable, 200)
      }}
    />
  )
}

const RKTApprovalScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<RktType, Partial<RktPagingParams>>>({ refreshKey: 0 })
  
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktManage: useAccessValue(roleModules, Access.RKT_MANAGE),
    },
  }

  useEffect(() => {
    if (access?.schedule?.rktManage === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rktManage])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.schedule?.rktManage ?
      <Container maxWidth={false}>
        <Box className={'my-6'}>
          <Typography variant={'h1'} component={'h2'}>Persetujuan RKT</Typography>
        </Box>
        <RktTableContext.Provider value={{ state, updateContext }}>
          <Box className={'my-4'}>
            <SearchRKTApproval {...props} />
          </Box>
          <RKTApprovalTable {...props} />
        </RktTableContext.Provider>
      </Container>
      :
      <></>
  )
}

export default RKTApprovalScreen