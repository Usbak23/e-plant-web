import React, { ChangeEvent, MouseEvent, useContext, useEffect } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { OrganizationType } from '@app/model/Organization'
import { HTTPErrorType } from '@app/model/ResponseType'
import { TPHPagingParams, TPHType } from '@app/model/TPH'
import ConfirmationDialog from '@components/confirmation-dialog'
import Link from '@components/link'
import PopoverIconButton from '@components/popover-icon-button'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import { getTPHPaging } from '@domain/redux/e-plantation/tph/actions'
import {
  createQueryTable,
  TableState,
  useRefreshTable,
} from '@domain/utils/hooks/material-table'
import CheckIcon from '@mui/icons-material/Check'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import DownloadIcon from '@mui/icons-material/Download'
import { LoadingButton } from '@mui/lab'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import TPHTableContext, {
  TPHTableContextType,
} from '@presentation/screens/app/master/tph/context'
import CreateOrEditTPHDialog from './_components/CreateOrEditTPHDialog'
import DownloadCardsBulkDialog from './_components/DownloadCardsBulkDialog'
import FilterTPHDialog, { TPHFilterValue } from './_components/FilterTPHDialog'
import Chip from '@mui/material/Chip'
import FilterListIcon from '@mui/icons-material/FilterList'
import { GeoJSON } from 'geojson'
import GeojsonRenderedDialog from '@components/geojson-rendered-dialog'
import { BlockType } from '@app/model/Block'
import { DivisionType } from '@app/model/Division'
import MapArea from '../../../../components/geojson-openlayer'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import QRCodeDialog from '@components/qr-code-dialog'
import jsPDF from 'jspdf'

const CreateTPHButton: React.FC<TPHScreenProps> = (props) => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(TPHTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap'}
        sx={{ flexShrink: 0, minWidth: 'max-content', px: 3 }}
      >
        Tambah TPH
      </Button>
      <CreateOrEditTPHDialog
        {...props}
        openCloseState={openCloseState}
        callback={refreshTable}
        isDetail={Boolean(props.block)}
        initEditValue={{
          block: {
            id: props.block!,
            division: {
              id: props.division!,
              organization: { id: props?.organization! }
            }
          },
        } as TPHType}
      />
    </>
  )
}

const DownloadTemplateButton: React.FC<ComponentProps> = (props) => {
  const { loading, error } = props.db.ePlantation.tph.downloadTemplateStatus || {}
  const [openError, setError] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.tph.downloadTemplateTPH({}).unwrap()
    } catch (e) {
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.tph.clearStateDownloadTemplateTPH()
    }
  }, [])
  return (
    <>
      <LoadingButton
        variant="contained"
        loading={loading}
        onClick={handleClick}
        className={'whitespace-nowrap'}
        sx={{
          flexShrink: 0,
          minWidth: 'max-content',
          px: 2.5,
          backgroundColor: '#F0B10D',
          '&:hover': { backgroundColor: '#d49a0b' },
        }}
      >
        Download Template
      </LoadingButton>
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )
}

const ImportButton: React.FC<ComponentProps> = (props) => {
  const refreshTable = useRefreshTable(TPHTableContext)
  const { loading, error } = props.db.ePlantation.tph.importStatus || {}
  const [openError, setError] = React.useState(false)
  const [openSuccess, setSuccess] = React.useState(false)
  const [importResult, setImportResult] = React.useState<any>(null)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      handleImport(file)
    }
  }

  const handleImport = async (file: File) => {
    try {
      const result = await props.dispatch.ePlantation.tph.importTPH({ file }).unwrap()
      setImportResult(result.data.response)
      setSuccess(true)
      refreshTable()
    } catch (e) {
      setError(true)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.tph.clearStateImportTPH()
    }
  }, [])

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept=".xls,.xlsx"
        onChange={handleFileSelect}
      />
      <LoadingButton
        variant="contained"
        loading={loading}
        onClick={handleClick}
        className={'whitespace-nowrap'}
        sx={{
          flexShrink: 0,
          minWidth: 'max-content',
          px: 2.5,
          backgroundColor: '#1976d2',
          '&:hover': { backgroundColor: '#1565c0' },
        }}
      >
        Import
      </LoadingButton>
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity}
        onClickOuterDialog={() => setError(false)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setError(false)
        }}
      />
      <ConfirmationDialog
        open={openSuccess}
        title={`Import berhasil! ${importResult?.successCount || 0} data berhasil diimport, ${importResult?.errorCount || 0} data gagal.`}
        variant={'success'}
        onClickOuterDialog={() => {
          setSuccess(false)
          setImportResult(null)
        }}
      />
    </>
  )
}

const DownloadCardsBulkButton: React.FC<ComponentProps & { filter?: TPHFilterValue }> = (props) => {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button
        variant="contained"
        startIcon={<DownloadIcon />}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap'}
        sx={{
          flexShrink: 0,
          minWidth: 'max-content',
          px: 2.5,
          backgroundColor: '#1976d2',
          '&:hover': { backgroundColor: '#115293' },
        }}
      >
        Download Card
      </Button>
      <DownloadCardsBulkDialog
        openCloseState={[open, setOpen]}
        initialOrganization={props.filter?.organization}
        initialDivision={props.filter?.division}
        initialBlockId={props.filter?.block}
      />
    </>
  )
}

const FilterTPHButton: React.FC<{ filter: TPHFilterValue, onApplyFilter: (value: TPHFilterValue) => void }> = ({ filter, onApplyFilter }) => {
  const [open, setOpen] = React.useState(false)
  const isActive = Boolean(filter.organization)
  return (
    <>
      <Button
        variant={isActive ? 'contained' : 'outlined'}
        startIcon={<FilterListIcon />}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap'}
        sx={{ flexShrink: 0, minWidth: 'max-content', px: 2.5 }}
      >
        Filter
      </Button>
      <FilterTPHDialog openCloseState={[open, setOpen]} value={filter} onApply={onApplyFilter} />
    </>
  )
}

const TPHFilterSummary: React.FC<{ filter: TPHFilterValue, total: number | null, onApplyFilter: (value: TPHFilterValue) => void }> = ({ filter, total, onApplyFilter }) => {
  if (!filter.organization && total === null) return null
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
      {filter.organization && (
        <Chip
          label={`Organisasi: ${filter.organizationName || '-'}`}
          onDelete={() => onApplyFilter({})}
        />
      )}
      {filter.division && (
        <Chip
          label={`Divisi: ${filter.divisionName || '-'}`}
          onDelete={() => onApplyFilter({
            organization: filter.organization,
            organizationName: filter.organizationName,
          })}
        />
      )}
      {filter.block && (
        <Chip
          label={`Blok: ${filter.blockName || '-'}`}
          onDelete={() => onApplyFilter({ ...filter, block: undefined, blockName: undefined })}
        />
      )}
      {total !== null && (
        <Typography variant={'subtitle2'} sx={{ ml: 'auto', fontWeight: 600 }}>
          Total: {total.toLocaleString('id-ID')} TPH
        </Typography>
      )}
    </Box>
  )
}

const SortingButton: React.FC<ComponentProps> = (props) => {
  const context = useContext<TPHTableContextType>(TPHTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon
      className={'ml-5 text-right justify-end'}
      sx={{ color: 'inherit' }}
    >
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: TPHPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort,
            },
          })
          handleClose()
        }
        return (
          <div>
            <div className={'text-center mb-2 '}>
              <Typography className={'font-bold'}>Urutkan</Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('name:asc')}
                sx={{
                  backgroundColor:
                    selected === 'name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama TPH A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor:
                    selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama TPH Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor:
                    selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>
                  Terakhir Dibuat
                </Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor:
                    selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>
                  Terakhir Diubah
                </Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const SearchTPH: React.FC<ComponentProps> = (props) => {
  const context = useContext<TPHTableContextType>(TPHTableContext)
  const refreshTable = useRefreshTable(TPHTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama TPH', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama TPH') || (activeLabel === '') ? event.target.value : '',
      },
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama TPH')?.value!,
      }
    })
  }, [advancedSearches.find((advanced) => advanced.label === 'Nama TPH')?.value])


  return <SearchBox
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
          if (advanced.label === 'Nama TPH') {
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
    }} />
}

const ExportQRButton: React.FC<ComponentProps & { currentPageData: TPHType[] }> = ({ currentPageData }) => {
  const [loading, setLoading] = React.useState(false)

  const exportQRToPDF = async () => {
    setLoading(true)
    try {
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = 210 // A4 width in mm
      const pageHeight = 297 // A4 height in mm
      const qrWidth = 60 // Width for each QR (3 columns)
      const qrHeight = 75 // Height for each QR
      const margin = 10
      const spacing = 5

      // Filter TPH yang punya QR
      const tphsWithQR = currentPageData.filter(tph => tph.qr)

      if (tphsWithQR.length === 0) {
        alert('Tidak ada TPH dengan QR code di halaman ini')
        setLoading(false)
        return
      }

      // Fetch all QR images first
      const qrImages = await Promise.all(
        tphsWithQR.map(async (tph) => {
          try {
            const response = await fetch(tph.qr!)
            const blob = await response.blob()
            return new Promise<string>((resolve) => {
              const reader = new FileReader()
              reader.onloadend = () => resolve(reader.result as string)
              reader.readAsDataURL(blob)
            })
          } catch (error) {
            console.error('Failed to load QR for TPH:', tph.name, error)
            return null
          }
        })
      )

      // Add images to PDF
      let xPos = margin
      let yPos = margin
      let count = 0

      qrImages.forEach((imageData) => {
        if (!imageData) return

        // Add image to PDF
        pdf.addImage(imageData, 'PNG', xPos, yPos, qrWidth, qrHeight)
        count++

        // 3 columns layout
        if (count % 3 === 0) {
          // Move to next row
          xPos = margin
          yPos += qrHeight + spacing

          // Check if need new page
          if (yPos + qrHeight > pageHeight - margin) {
            pdf.addPage()
            xPos = margin
            yPos = margin
          }
        } else {
          // Move to next column
          xPos += qrWidth + spacing
        }
      })

      // Save PDF
      pdf.save(`QR-TPH-Export-${new Date().getTime()}.pdf`)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Gagal export QR code')
    } finally {
      setLoading(false)
    }
  }

  return (
    <LoadingButton
      loading={loading}
      variant="outlined"
      startIcon={<DownloadIcon />}
      onClick={exportQRToPDF}
    >
      Export QR
    </LoadingButton>
  )
}

const TPHToolbar: React.FC<TPHScreenProps> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.isSuperAdmin
  const access = {
    master: {
      tphManage: useAccessValue(roleModules, Access.TPH_MANAGE),
    },
  }
  return (
    <Box
      className={'my-4'}
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: { xs: 'stretch', md: 'center' },
        flexWrap: 'wrap',
        gap: 1.5,
      }}
    >
      <Typography
        variant={props.title ? 'h3' : 'h1'}
        className={'whitespace-nowrap'}
        sx={{ mr: { xs: 0, md: 3 }, flexShrink: 0 }}
      >
        {props.title || 'TPH'}
      </Typography>
      <Box sx={{ flex: '1 1 220px', minWidth: 200 }}>
        <SearchTPH {...props} />
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          flexShrink: 0,
        }}
      >
        <SortingButton {...props} />
        {!props.block && props.onApplyFilter && (
          <FilterTPHButton filter={props.filter || {}} onApplyFilter={props.onApplyFilter} />
        )}
        {/* Export QR Button - Commented
        <ExportQRButton {...props} currentPageData={[]} /> */}
        {isSuperAdmin && (
          <>
            <DownloadTemplateButton {...props} />
            <ImportButton {...props} />
          </>
        )}
        {(access?.master?.tphManage || isSuperAdmin) && (
          <DownloadCardsBulkButton {...props} filter={props.filter} />
        )}
        {access?.master?.tphManage && (
          <CreateTPHButton {...props} />
        )}
      </Box>
    </Box>
  )
}

const DeleteTPHButton: React.FC<
  ComponentProps & {
    data: OrganizationType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.tph.clearStateDeleteTPH()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.tph.deleteTPH({ id: data.id }).unwrap()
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
        title={`Anda yakin ingin menghapus TPH?`}
        message={
          'Menghapus TPH akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
        }
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
    </div>
  )
}

const TPHTable: React.FC<TPHScreenProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<TPHTableContextType>(TPHTableContext)
  const refreshTable = useRefreshTable(TPHTableContext)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<TPHType | null>(null)
  const [selectedName, setSelectedName] = React.useState<TPHType['name'] | null>(null)
  const [geoJSON, setGeoJSON] = React.useState<GeoJSON | null>(null)
  const [dialogGeoJSON, openDialogGeoJson] = React.useState(false)
  const [doNotHaveGeoJSON, confirmDoNotHaveGeoJson] = React.useState(false)
  const [openQRDialog, setOpenQRDialog] = React.useState(false)
  const [selectedQR, setSelectedQR] = React.useState<TPHType | null>(null)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.tph.deleteStatus.error as HTTPErrorType

  const baseQuery = createQueryTable<TPHType, TPHPagingParams>(
    {
      page: context.state.params?.page || 0,
      limit: context.state.params?.limit || 10,
      name: context.state.params?.name,
      sort: context.state.params?.sort || `createdAt:${'desc'}`,
      block: props.block || context.state.params?.block,
      division: props.block ? undefined : context.state.params?.division,
      organization: props.block ? undefined : context.state.params?.organization,
    },
    getTPHPaging
  )
  const query: typeof baseQuery = (q) => baseQuery(q).then((result) => {
    props.onTotalChange?.(result.totalCount)
    return result
  })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      tphManage: useAccessValue(roleModules, Access.TPH_MANAGE),
    },
  }

  return (
    <>
      <Table
        Context={TPHTableContext}
        data={query}
        columns={[
          {
            render(row: TPHType) {
              return (
                <TableCard
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  {
                    (props.block && props.division) ?
                      (
                        <TableCardRow col={4}>
                          <Typography variant={'subtitle2'}>Nama TPH</Typography>
                          <Typography
                            className={'font-semibold no-underline'}
                            color={'#F0B10D'}
                          >
                            {row?.name || '-'}
                          </Typography>
                        </TableCardRow>
                      ) :
                      (
                        <TableCardRow col={3}>
                          <Typography variant={'subtitle2'}>Nama TPH</Typography>
                          <Typography
                            className={'font-semibold no-underline'}
                            color={'#F0B10D'}
                          >
                            {row?.name || '-'}
                          </Typography>
                        </TableCardRow>
                      )
                  }
                  {
                    (props.block && props.division) ?
                      (<TableCardRow col={4}>
                        <Typography variant={'subtitle2'}>Koordinat</Typography>
                        <Button
                          variant={'text'}
                          size={'small'}
                          sx={{
                            color: '#1390F2',
                            paddingLeft: 0
                          }}
                          style={{ padding: 0, minWidth: 0 }}
                          onClick={() => {
                            if (row?.geoJson) {
                              setGeoJSON(row.geoJson)
                              setSelectedName(row?.name)
                              openDialogGeoJson(true)
                            } else {
                              confirmDoNotHaveGeoJson(true)
                            }

                          }}
                        >
                          {row?.name || '-'}
                        </Button>

                      </TableCardRow>) :
                      (<TableCardRow col={3}>
                        <Typography variant={'subtitle2'}>Koordinat</Typography>
                        <Button
                          variant={'text'}
                          size={'small'}
                          sx={{
                            color: '#1390F2',
                            paddingLeft: 0
                          }}
                          style={{ padding: 0, minWidth: 0 }}
                          onClick={() => {
                            if (row?.geoJson) {
                              setGeoJSON(row.geoJson)
                              setSelectedName(row?.name)
                              openDialogGeoJson(true)
                            } else {
                              confirmDoNotHaveGeoJson(true)
                            }

                          }}
                        >
                          {row?.name || '-'}
                        </Button>

                      </TableCardRow>)
                  }
                  {
                    (props.division && props.block) ?
                      undefined :
                      (
                        <TableCardRow col={3}>
                          <Typography variant={'subtitle2'}>Divisi</Typography>
                          <Typography className={'font-semibold'}>
                            {row?.block?.division?.name || '-'}
                          </Typography>
                        </TableCardRow>
                      )
                  }
                  {
                    (props?.block && props?.division) ?
                      undefined :
                      (
                        <TableCardRow col={2}>
                          <Typography variant={'subtitle2'}>Blok</Typography>
                          <Typography className={'font-semibold'}>
                            {row?.block?.code || '-'}
                          </Typography>
                        </TableCardRow>
                      )
                  }
                  {access?.master?.tphManage &&
                    props?.block && props?.division
                    ?
                    (
                      <TableCardRow col={1}>
                        <div className={'flex'}>
                          <div className={'flex-grow'} />
                          {row.qr && (
                            <IconButton
                              onClick={() => {
                                setSelectedQR(row)
                                setOpenQRDialog(true)
                              }}
                              title="Lihat QR Code"
                            >
                              <QrCode2Icon />
                            </IconButton>
                          )}
                          <IconButton
                            onClick={() => {
                              setOpenEdit(true)
                              setSelectedEditRow(row)
                            }}
                          >
                            <CreateOutlinedIcon />
                          </IconButton>
                          <DeleteTPHButton
                            {...props}
                            router={router}
                            data={row}
                            openCloseError={openCloseDeleteError}
                            openCloseSuccess={openCloseDeleteSuccess}
                          />
                        </div>
                      </TableCardRow>)
                    : access?.master?.tphManage &&
                    (
                      <TableCardRow col={1}>
                        <div className={'flex'}>
                          <div className={'flex-grow'} />
                          {row.qr && (
                            <IconButton
                              onClick={() => {
                                setSelectedQR(row)
                                setOpenQRDialog(true)
                              }}
                              title="Lihat QR Code"
                            >
                              <QrCode2Icon />
                            </IconButton>
                          )}
                          <IconButton
                            onClick={() => {
                              setOpenEdit(true)
                              setSelectedEditRow(row)
                            }}
                          >
                            <CreateOutlinedIcon />
                          </IconButton>
                          <DeleteTPHButton
                            {...props}
                            router={router}
                            data={row}
                            openCloseError={openCloseDeleteError}
                            openCloseSuccess={openCloseDeleteSuccess}
                          />
                        </div>
                      </TableCardRow>)
                  }
                </TableCard>
              )
            },
          },
        ]}
      />
      {access?.master?.tphManage &&
        <CreateOrEditTPHDialog
          {...props}
          router={router}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          isDetail={Boolean(props.block)}
          initEditValue={selectedEditRow!}
          callback={() => {
            refreshTable()
            setSelectedEditRow(null)
          }}
        />
      }
      <ConfirmationDialog
        open={doNotHaveGeoJSON}
        title={'TPH ini tidak memiliki GeoJSON'}
        variant={'error'}
        onClickOuterDialog={() => confirmDoNotHaveGeoJson(false)}
      />
      {geoJSON &&
        <MapArea
          // @ts-ignore
          geoJSON={geoJSON!}
          openCloseState={[dialogGeoJSON, openDialogGeoJson]}
          title={`Peta ${selectedName}`}
          submitButtonLabel={'Tutup'}
          submitButtonProps={{
            onClick: () => {
              openDialogGeoJson(false)
            }
          }}
        />
      }
      {/* <GeojsonRenderedDialog
        geoJSON={geoJSON!}
        openCloseState={[dialogGeoJSON, openDialogGeoJson]}
        title={`Peta ${selectedName}`}
        submitButtonLabel={'Tutup'}
        submitButtonProps={{
          onClick: () => {
            openDialogGeoJson(false)
          }
        }}
      /> */}
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                router?.replace("/404")
              }
            },
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={error?.message || 'Error'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                router?.replace("/404")
              }
            },
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'TPH berhasil dihapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          },
        }}
      />
      <QRCodeDialog
        open={openQRDialog}
        onClose={() => {
          setOpenQRDialog(false)
          setSelectedQR(null)
        }}
        qrUrl={selectedQR?.qr}
        code={selectedQR?.code}
        name={selectedQR?.name}
        tphId={selectedQR?.id}
      />
    </>
  )
}

interface TPHScreenProps extends ComponentProps {
  organization?: OrganizationType['id']
  division?: DivisionType['id']
  block?: BlockType['id']
  title?: string
  filter?: TPHFilterValue
  onApplyFilter?: (value: TPHFilterValue) => void
  onTotalChange?: (total: number) => void
}
const TPHScreen: React.FC<TPHScreenProps> = (props) => {
  const [state, updateContext] = React.useState<
    TableState<TPHType, Partial<TPHPagingParams>>
  >({ refreshKey: 0 })
  const [filter, setFilter] = React.useState<TPHFilterValue>({})
  const [total, setTotal] = React.useState<number | null>(null)

  const handleApplyFilter = (value: TPHFilterValue) => {
    setFilter(value)
    updateContext({
      ...state,
      refreshKey: state.refreshKey + 1,
      params: {
        ...state.params,
        page: 0,
        organization: value.organization,
        division: value.division,
        block: value.block,
      },
    })
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      tphRead: useAccessValue(roleModules, Access.TPH_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.tphRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.tphRead])

  /**
   * Perform clean up after using context
   */

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.master?.tphRead ?
      <TPHTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <TPHToolbar {...props} filter={filter} onApplyFilter={handleApplyFilter} />
          {!props.block && (
            <TPHFilterSummary filter={filter} total={total} onApplyFilter={handleApplyFilter} />
          )}
          <TPHTable {...props} onTotalChange={setTotal} />
        </Container>
      </TPHTableContext.Provider>
      :
      <></>
  )
}

export default TPHScreen
