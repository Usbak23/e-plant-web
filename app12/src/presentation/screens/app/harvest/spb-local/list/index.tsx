import React from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import CreateEditSpbLocalDialog from '../_components/create-edit-dialog'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import DownloadIcon from '@mui/icons-material/Download'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import AddIcon from '@mui/icons-material/Add'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { OrganisasiNameIcon, DivisionAreaIcon, CalendarIcon, JumlahJanjangIcon } from '@app/presentation/components/icons'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import { months } from '@app/presentation/utils/data'
import _ from 'lodash'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TablePagination from '@mui/material/TablePagination'
import EmptyStateModule from '@app/presentation/components/empty-state'
import ConfirmationDialog from '@components/confirmation-dialog'
import CircularIndeterminate from '@app/presentation/components/loading/loading'
import { System } from '@domain/services/System'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: { minWidth: 53 },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: 'nowrap' as any, textAlign: 'center' as any },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: 'nowrap' as any, textAlign: 'center' as any },
}))

const SPBLocalListScreen: React.FC<ComponentProps> = (props) => {
  const classes = useStyles()
  const query = props.router.query as { divisionId: string; date: string }
  const detailDivision = props.db.ePlantation.division.divisionDetail.data
  const getDate = query?.date?.split('-') || ''
  const numberMonth = _.toNumber(getDate[1]) - 1
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [activeLabel, setActiveLabel] = React.useState('')
  const openCloseState = React.useState(false)
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Blok', value: null },
    { label: 'TPH', value: null },
    { label: 'No. Kendaraan', value: null },
  ])

  // TODO: connect to backend
  const [loading, setLoading] = React.useState(false)
  const [data, setData] = React.useState<any[]>([])
  const [totalDocs, setTotalDocs] = React.useState(0)
  const [totalJanjang, setTotalJanjang] = React.useState(0)

  const fetchData = React.useCallback(() => {
    if (!query.divisionId || !query.date) return
    setLoading(true)
    System.instance.ePlantation.spbLocal.list({ divisionId: query.divisionId, date: query.date, page, limit: rowsPerPage })
      .then((res: any) => {
        const resData = res?.data?.response
        setData(resData?.docs || [])
        setTotalDocs(resData?.totalDocs || 0)
        setTotalJanjang(resData?.docs?.reduce((acc: number, item: any) => {
          const itemTotal = item.items?.reduce((s: number, i: any) => s + (i.janjang || 0), 0) || 0
          return acc + itemTotal
        }, 0) || 0)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [query.divisionId, query.date, page, rowsPerPage])

  React.useEffect(() => { fetchData() }, [fetchData])

  const [editData, setEditData] = React.useState<any>(null)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const handleDelete = () => {
    if (!deleteId) return
    System.instance.ePlantation.spbLocal.delete({ id: deleteId })
      .then(() => { setDeleteId(null); fetchData() })
      .catch(() => alert('Gagal menghapus'))
  }

  const handleExport = () => {
    const XLSX = require('xlsx')
    const orgName = detailDivision?.organization?.name || '-'
    const divName = detailDivision?.name || '-'
    const dateStr = query.date || '-'

    const headerRows = [
      ['Organisasi', orgName],
      ['Divisi', divName],
      ['Tanggal', dateStr],
      [],
    ]
    const tableHeader = ['Kendaraan', 'Blok', 'Tahun Tanam', 'TPH', 'Jumlah JJG']
    const tableRows = data.flatMap((row: any) =>
      (row.items || []).map((item: any) => [
        row.gardenTonnage?.poNumber ? `${row.gardenTonnage.poNumber} - ${row.gardenTonnage.item?.serialNumber || ''}` : '-',
        item.block?.code || '-',
        (() => { try { const v = JSON.parse(item.plantingYear || '[]'); return Array.isArray(v) ? v.join(', ') : v } catch { return item.plantingYear || '-' } })(),
        item.tph?.name || item.tph?.code || '-',
        item.janjang || 0,
      ])
    )
    const wsData = [...headerRows, tableHeader, ...tableRows]
    const ws = XLSX.utils.aoa_to_sheet(wsData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'SPB Local')
    XLSX.writeFile(wb, `SPB-Local-${dateStr}.xlsx`)
  }

  return (
    <Container maxWidth={false} sx={{ px: 0 }}>
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, mt: 2 }}>SPB Local</Typography>
      <Paper className={'mx-0 my-10 px-8 pt-4 pb-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Organisasi"
                  secondary={detailDivision?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Divisi"
                  secondary={detailDivision?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Tanggal"
                  secondary={`${getDate[2]} ${months[numberMonth]} ${getDate[0]}`}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahJanjangIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Jumlah JJG"
                  secondary={totalJanjang || 0}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center w-3/4'}>
        <SearchBox
          onInputChange={(e) => {
            const value = (e.target as HTMLInputElement).value
            setAdvancedSearches((prevs) => prevs.map((prev) => {
              if (prev.label === (activeLabel || 'Blok')) return { ...prev, value }
              return prev
            }))
          }}
          onClickSearch={() => {}}
          activeLabel={activeLabel}
          advancedSearches={advancedSearches}
          onHitEnter={() => {}}
          onChangeLabel={(label) => setActiveLabel(label)}
          onClickDeleteChip={(current) => {
            setAdvancedSearches((searches) => searches.map((s) => {
              if (s.label === current.label) return { ...s, value: null }
              return s
            }))
            setActiveLabel('')
          }}
        />
        <Box mr={1} />
        <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleExport} className="whitespace-nowrap">
          Export
        </Button>
        <Box mr={1} />
        <Button variant="contained" color="primary" onClick={() => { setEditData(null); openCloseState[1](true) }} className="whitespace-nowrap">
          Tambah SPB Local
        </Button>
      </Box>

      {loading ? (
        <CircularIndeterminate />
      ) : data.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', height: '50vh' }}>
          <EmptyStateModule {...props} />
        </Box>
      ) : (
        <>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ background: '#E5E5E5' }}>
                <TableCell className={classes.th}>Kendaraan</TableCell>
                <TableCell className={classes.th}>Blok</TableCell>
                <TableCell className={classes.th}>Tahun Tanam</TableCell>
                <TableCell className={classes.th}>TPH</TableCell>
                <TableCell className={classes.th}>Jumlah JJG</TableCell>
                <TableCell className={classes.th}>Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.flatMap((row: any, spbIdx: number) =>
                (row.items || []).map((item: any, itemIdx: number) => (
                  <TableRow key={`${spbIdx}-${itemIdx}`}>
                    <TableCell className={classes.td}>{row.gardenTonnage?.poNumber ? `${row.gardenTonnage.poNumber} - ${row.gardenTonnage.item?.serialNumber || ''}` : '-'}</TableCell>
                    <TableCell className={classes.td}>{item.block?.code || '-'}</TableCell>
                    <TableCell className={classes.td}>{(() => { try { const v = JSON.parse(item.plantingYear || '[]'); return Array.isArray(v) ? v.join(', ') : v } catch { return item.plantingYear || '-' } })()}</TableCell>
                    <TableCell className={classes.td}>{item.tph?.name || item.tph?.code || '-'}</TableCell>
                    <TableCell className={classes.td}>{item.janjang || 0}</TableCell>
                    {itemIdx === 0 && (
                      <TableCell className={classes.td} rowSpan={row.items?.length || 1}>
                        {(() => {
                          const isCompleted =
                            row.gardenTonnage?.status !== 'draft' &&
                            (row.gardenTonnage?.status === 'submitted' || Number(row.gardenTonnage?.grossWeight) > 0)
                          if (isCompleted) {
                            return (
                              <Chip
                                label="Tonase Selesai"
                                size="small"
                                sx={{ backgroundColor: '#E8F5E9', color: '#2E7D32', fontWeight: 500, fontSize: 11 }}
                              />
                            )
                          }
                          return (
                            <div className={'flex justify-center'}>
                              <IconButton onClick={() => { setEditData(row); openCloseState[1](true) }}>
                                <CreateOutlinedIcon />
                              </IconButton>
                              <IconButton onClick={() => setDeleteId(row.id)} color="error">
                                <DeleteOutlineOutlinedIcon />
                              </IconButton>
                            </div>
                          )
                        })()}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={totalDocs}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0) }}
          rowsPerPageOptions={[10, 25, 50, 100]}
        />
        </>
      )}

      <CreateEditSpbLocalDialog
        {...props}
        openCloseState={openCloseState}
        callback={fetchData}
        initEditValue={editData}
      />
      <ConfirmationDialog
        open={Boolean(deleteId)}
        title="Hapus SPB Local"
        message="Anda yakin ingin menghapus data SPB Local ini?"
        variant="warning"
        onClickOuterDialog={() => setDeleteId(null)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setDeleteId(null)
        }}
      />
    </Container>
  )
}

export default SPBLocalListScreen
