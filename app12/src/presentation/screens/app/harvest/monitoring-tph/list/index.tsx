import React from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import Button from '@mui/material/Button'
import DownloadIcon from '@mui/icons-material/Download'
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
import CircularIndeterminate from '@app/presentation/components/loading/loading'
import { System } from '@domain/services/System'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: { minWidth: 53 },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: 'nowrap' as any, textAlign: 'center' as any },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: 'nowrap' as any, textAlign: 'center' as any },
}))

const getDateBgColor = (dateStr: string): string | undefined => {
  const diff = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(dateStr).setHours(0, 0, 0, 0)) / 86400000)
  if (diff === 1) return '#E3F2FD'
  if (diff === 2) return '#FFF9C4'
  if (diff === 3) return '#FFCDD2'
  if (diff > 3) return '#EEEEEE'
  return undefined
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  const day = d.getDate()
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
  return `${day} ${monthNames[d.getMonth()]} ${d.getFullYear()}`
}

interface MonitoringTphRow {
  tphId: string
  tphName?: string
  tphCode?: string
  blockId: string
  blockCode?: string
  plantingYear?: string
  date: string
  totalJanjang: number
  pickedJanjang: number
  sisaJanjang: number
  photo?: string | null
}

const MonitoringTPHListScreen: React.FC<ComponentProps> = (props) => {
  const classes = useStyles()
  const query = props.router.query as { divisionId: string; month: string; year: string }
  const detailDivision = props.db.ePlantation.division.divisionDetail.data
  const numberMonth = _.toNumber(query?.month) - 1
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Blok', value: null },
    { label: 'TPH', value: null },
  ])

  const [loading, setLoading] = React.useState(false)
  const [data, setData] = React.useState<MonitoringTphRow[]>([])
  const [summaryData, setSummaryData] = React.useState({ totalJanjangDiTph: 0, janjangTerangkut: 0 })
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [totalDocs, setTotalDocs] = React.useState(0)

  const fetchData = React.useCallback(() => {
    if (!query.divisionId || !query.month || !query.year) return
    setLoading(true)
    Promise.all([
      System.instance.ePlantation.monitoringTph.list({ divisionId: query.divisionId, month: query.month, year: query.year, page, limit: rowsPerPage }),
      System.instance.ePlantation.monitoringTph.summary({ divisionId: query.divisionId, month: query.month, year: query.year }),
    ]).then(([listRes, summaryRes]) => {
      const resData = listRes.data?.response
      setData(resData?.docs || [])
      setTotalDocs(resData?.totalDocs || 0)
      const summaryResp = summaryRes.data?.response
      const totalJanjangDiTph = summaryResp?.totalJanjangDiTph ?? summaryResp?.sisaJanjang ?? Math.max(0, (summaryResp?.totalJanjang || 0) - (summaryResp?.pickedJanjang || 0))
      const janjangTerangkut = summaryResp?.janjangTerangkut ?? summaryResp?.pickedJanjang ?? 0
      setSummaryData({ totalJanjangDiTph, janjangTerangkut })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [query.divisionId, query.month, query.year, page, rowsPerPage])

  React.useEffect(() => { fetchData() }, [fetchData])

  const searchBlock = advancedSearches.find(a => a.label === 'Blok')?.value || ''
  const searchTph = advancedSearches.find(a => a.label === 'TPH')?.value || ''
  const filteredData = data.filter((row: MonitoringTphRow) =>
    (row.sisaJanjang ?? 0) > 0 &&
    (row.blockCode?.toLowerCase() || '').includes(searchBlock.toLowerCase()) &&
    (row.tphCode?.toLowerCase() || '').includes(searchTph.toLowerCase())
  )

  const handleExport = () => {
    const XLSX = require('xlsx')
    const orgName = detailDivision?.organization?.name || '-'
    const divName = detailDivision?.name || '-'
    const periodStr = `${months[numberMonth]} ${query.year}`

    const headerRows = [
      ['Organisasi', orgName],
      ['Divisi', divName],
      ['Bulan', periodStr],
      ['Jumlah Janjang di TPH', summaryData.totalJanjangDiTph],
      ['Janjang Terangkut', summaryData.janjangTerangkut],
      [],
    ]
    const tableHeader = ['Tanggal', 'Blok', 'TPH', 'Jumlah Janjang di TPH']
    const tableRows = filteredData.map((row: MonitoringTphRow) => [
      formatDate(row.date),
      row.blockCode || '-',
      row.tphName || row.tphCode || '-',
      row.sisaJanjang ?? 0,
    ])
    const wsData = [...headerRows, tableHeader, ...tableRows]
    const ws = XLSX.utils.aoa_to_sheet(wsData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Monitoring TPH')
    XLSX.writeFile(wb, `Monitoring-TPH-${query.month}-${query.year}.xlsx`)
  }

  return (
    <Container maxWidth={false} sx={{ px: 0 }}>
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, mt: 2 }}>Monitoring TPH</Typography>
      <Paper className={'mx-0 my-10 px-8 pt-4 pb-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={2.5}>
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
          <Grid item xs={12} md={2}>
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
          <Grid item xs={12} md={2}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Bulan"
                  secondary={`${months[numberMonth]} ${query?.year}`}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={2.75}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahJanjangIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Jumlah Janjang di TPH"
                  secondary={summaryData.totalJanjangDiTph || 0}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={2.75}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahJanjangIcon sx={{ fill: '#F4F4F4', width: 40, height: 40 }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: '#000' }}
                  secondaryTypographyProps={{ variant: 'caption', fontStyle: 'italic' }}
                  primary="Janjang Terangkut"
                  secondary={summaryData.janjangTerangkut || 0}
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
      </Box>

      {loading ? (
        <CircularIndeterminate />
      ) : filteredData.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', height: '50vh' }}>
          <EmptyStateModule {...props} />
        </Box>
      ) : (
        <>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ background: '#E5E5E5' }}>
                <TableCell className={classes.th}>Tanggal</TableCell>
                <TableCell className={classes.th}>Blok</TableCell>
                <TableCell className={classes.th}>TPH</TableCell>
                <TableCell className={classes.th}>Jumlah Janjang di TPH</TableCell>
                <TableCell className={classes.th}>Foto TPH</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredData.map((row: MonitoringTphRow, idx: number) => (
                <TableRow key={idx}>
                  <TableCell className={classes.td} sx={{ backgroundColor: getDateBgColor(row.date) }}>{formatDate(row.date)}</TableCell>
                  <TableCell className={classes.td}>{row.blockCode || '-'}</TableCell>
                  <TableCell className={classes.td}>{row.tphName || row.tphCode || '-'}</TableCell>
                  <TableCell className={classes.td}>{row.sisaJanjang}</TableCell>
                  <TableCell className={classes.td}>
                    {row.photo ? <img src={row.photo} alt="TPH" style={{ width: 50, height: 50, objectFit: 'cover' }} /> : '-'}
                  </TableCell>
                </TableRow>
              ))}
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

      <Box sx={{ display: 'flex', gap: 3, mt: 3, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography variant="caption" fontWeight="bold">Keterangan Status:</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, backgroundColor: '#E3F2FD', border: '1px solid #ccc' }} />
          <Typography variant="caption">1 Hari</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, backgroundColor: '#FFF9C4', border: '1px solid #ccc' }} />
          <Typography variant="caption">2 Hari</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, backgroundColor: '#FFCDD2', border: '1px solid #ccc' }} />
          <Typography variant="caption">3 Hari</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ width: 16, height: 16, backgroundColor: '#EEEEEE', border: '1px solid #ccc' }} />
          <Typography variant="caption">&gt; 3 Hari</Typography>
        </Box>
      </Box>
    </Container>
  )
}

export default MonitoringTPHListScreen
