import { ComponentProps } from '@app/model/ComponentProps'
import React, { ChangeEvent, MouseEvent, useEffect } from 'react'
import Table from '@components/table'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CostTableContext, { CostTableContextType } from './context'
import { useContext } from 'react'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import { CostPagingParams, CostType } from '@app/model/Cost'
import MenuItem from '@mui/material/MenuItem'
import Container from '@mui/material/Container'
import Button from '@mui/material/Button'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import CreateOrEditCostDialog from '@presentation/screens/app/master/costs/_components'
import LoadingButton from '@mui/lab/LoadingButton'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { getCostPaging } from '@domain/redux/e-plantation/cost/actions'
import makeStyles from '@mui/styles/makeStyles'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import formatRupiah from './_components/_ToRupiahHelper'
import { HTTPErrorType } from '@app/model/ResponseType'

type Theme = any

const useStyles = makeStyles((theme: Theme) => ({
  fontHeader: {
    p: theme.typography.subtitle2
  },
  subContent: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  iconInCard: {
    fill: 'transparent !important'
  }
}))

const SearchCost: React.FC<ComponentProps> = props => {
  const context = useContext<CostTableContextType>(CostTableContext)
  const refreshTable = useRefreshTable(CostTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Biaya', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Biaya') || (activeLabel === '') ? event.target.value : '',
      }
    })
  }
  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return { ...prev, value: '' }
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Biaya')?.value!,
      }
    })
  }, [advancedSearches.find((advanced) => advanced.label === 'Nama Biaya')?.value])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      advancedSearches={advancedSearches}
      onHitEnter={(event) => {
        // @ts-ignore
        const value = event?.target?.value

        // default search
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Nama Biaya') {
              return {
                ...advanced,
                value,
              }
            }
            return advanced
          }))
        }

        // advanced search
        setAdvancedSearches((prevs) => prevs.map(advanced => {
          if (advanced.label === activeLabel) {
            return {
              ...advanced,
              value,
            }
          }
          return advanced
        }))
      }}
      onChangeLabel={(label) => setActiveLabel(label)}
      onClickDeleteChip={(current) => {
        setAdvancedSearches((searches) => searches.map((search) => {
          if (search.label === current.label) {
            return {
              ...search,
              value: null
            }
          }
          return search
        }))
        setActiveLabel('')
        setTimeout(refreshTable, 200)
      }}
    />
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<CostTableContextType>(CostTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: CostPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort
            }
          })
          handleClose()
        }
        return (
          <div>
            <div className={'text-center mb-2'}>
              <Typography className={'font-bold'}>
                Urutkan
              </Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('name:asc')}
                sx={{
                  backgroundColor: selected === 'name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Cost A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Cost Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportConstCsvButton: React.FC<ComponentProps> = props => {
  const { loading, error, data } = props.db.ePlantation.cost.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.cost.exportCostsCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.cost.clearStateExportCostsCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        sx={{
          color: '#FFFF',
          backgroundColor: '#24272B',
          '&: hover': {
            backgroundColor: '#24272B',
            color: '#FFF'
          }
        }}>
        Export .csv
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Biaya Umum?'}
        message={'Data Biaya Umum akan diekspor dalam format.csv'}
        onClickOuterDialog={() => setOpen(true)}
        variant={'warning'}
        primaryButtonProps={{
          label: 'Export',
          onClick: () => handleClick()
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpen(false)
        }}
      />
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )
}

const CreateCostButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(CostTableContext)
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-8'}>
        Tambah Biaya
      </Button>
      <CreateOrEditCostDialog
        {...props}
        openCloseState={openCloseState}
        callback={refreshTable}
      />
    </>
  )
}

const CostsToolbar: React.FC<ComponentProps> = props => {
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'} className={'whitespace-nowrap'}>Biaya</Typography>
      <Box mr={15} />
      <SearchCost {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <ExportConstCsvButton {...props} />
      <Box mr={1} />
      <CreateCostButton {...props} />
    </Box>
  )
}

const EditCostButton: React.FC<ComponentProps & { data: CostType }> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(CostTableContext)
  return (
    <div>
      <IconButton onClick={() => setOpenDialog(true)}>
        <CreateOutlinedIcon />
      </IconButton>
      <CreateOrEditCostDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        initEditValue={props.data}
        callback={refreshTable}
      />
    </div>
  )
}

const DeleteCostButton: React.FC<ComponentProps &
{
  data: CostType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.cost.clearStateDeleteCost()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.cost.deleteCost({ id: data?.id }).unwrap()
      // await dispatch.ePlantation.division.deleteDivision({ id: data?.id }).unwrap()
      props.openCloseSuccess[1](true)
    } catch (e) {
      setDialogError(true)
    }
  }
  return (
    <div>
      <IconButton onClick={() => setOpenDialog(true)}>
        <DeleteOutlineOutlinedIcon />
      </IconButton>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus Biaya Umum ${data.name}?`}
        message={`Menghapus Biaya Umum ${data.name} akan menghapus data didalamnya dan tidak dapat dikembalikan.`}
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose
        }}
      />
    </div>
  )
}

const CostTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const context = useContext<CostTableContextType>(CostTableContext)
  const refreshTable = useRefreshTable(CostTableContext)
  const query = createQueryTable<CostType, CostPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 5,
    sort: context.state.params?.sort,
    name: context.state.params?.name,
  }, getCostPaging)
  const classes = useStyles()
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.cost.deleteStatus?.error

  return (
    <>
      <Table
        Context={CostTableContext}
        data={query}
        columns={[
          {
            render(row: CostType) {
              return (
                <TableCard>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Nomor Biaya</Typography>
                    <Typography className={classes.subContent}>{row?.costNumber || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Nama Biaya</Typography>
                    <Typography className={'font-semibold'}>{row?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Deskripsi Biaya</Typography>
                    <Typography className={'font-semibold'}>{row?.description || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Besar Biaya</Typography>
                    <Typography className={'font-semibold'}>{formatRupiah(row?.cost, 'Rp. ')}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <div className={'flex'}>
                      <div className={'flex-grow'} />
                      <EditCostButton {...props} router={router} data={row} />
                      <DeleteCostButton {...props} router={router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                    </div>
                  </TableCardRow>
                </TableCard>
              )
            }
          }
        ]}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={error?.severity}
        open={openCloseDeleteError[0]}
        title={error?.errorDetail?.title || 'Error'}
        message={error?.errorDetail?.message || '-'}
        onClickOuterDialog={() => openCloseDeleteError[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => openCloseDeleteError[1](false)
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Berhasil Hapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          }
        }}
      />
    </>
  )
}


export const CostsScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<CostType, Partial<CostPagingParams>>>({ refreshKey: 0 })

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <CostTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <CostsToolbar {...props} />
        <CostTable {...props} />
      </Container>
    </CostTableContext.Provider>
  )
}

export default CostsScreen