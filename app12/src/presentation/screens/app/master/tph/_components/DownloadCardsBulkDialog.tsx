import React, { useEffect, useMemo, useState } from 'react'
import MainDialog from '@components/main-dialog'
import SelectBox from '@components/select-box'
import { OptionProps } from '@app/model/Base'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import FormLabel from '@mui/material/FormLabel'
import TextField from '@mui/material/TextField'
import Collapse from '@mui/material/Collapse'
import Button from '@mui/material/Button'
import DownloadIcon from '@mui/icons-material/Download'
import FileDownload from 'js-file-download'
import { System } from '@domain/services/System'
import { BulkCardSummaryItem } from '@domain/services/e-plantation/TPH'
import { parseSelectionRange, SelectionRangeResult } from './cardRange'

export interface DownloadCardsBulkDialogProps {
  openCloseState: [boolean, (open: boolean) => void]
  initialOrganization?: string
  initialDivision?: string
  initialBlockId?: string
}

export const DownloadCardsBulkDialog: React.FC<DownloadCardsBulkDialogProps> = ({
  openCloseState,
  initialOrganization = '',
  initialDivision = '',
  initialBlockId = '',
}) => {
  const [open, setOpen] = openCloseState
  const [selectedOrganization, setSelectedOrganization] = useState<string>(initialOrganization)
  const [selectedDivision, setSelectedDivision] = useState<string>(initialDivision)
  const [selectedBlockId, setSelectedBlockId] = useState<string>(initialBlockId)
  const [format, setFormat] = useState<'pdf' | 'zip'>('pdf')
  const [incrementVersion, setIncrementVersion] = useState<boolean>(false)

  const [loadingCount, setLoadingCount] = useState<boolean>(false)
  const [cardCount, setCardCount] = useState<number | null>(null)
  const [cardItems, setCardItems] = useState<BulkCardSummaryItem[]>([])
  const [rangeMode, setRangeMode] = useState<'all' | 'custom'>('all')
  const [cardRangeInput, setCardRangeInput] = useState<string>('')
  const [showCardList, setShowCardList] = useState<boolean>(false)
  const [downloading, setDownloading] = useState<boolean>(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const blockOptions = useBlockOptions({ division: selectedDivision })

  const allDivisionOption: OptionProps = { id: '', value: '', displayValue: 'Semua Divisi' }
  const allBlockOption: OptionProps = { id: '', value: '', displayValue: 'Semua Blok' }

  const combinedDivisionOptions = [allDivisionOption, ...divisionOptions]
  const combinedBlockOptions = [allBlockOption, ...blockOptions]

  // Reset state on dialog open
  useEffect(() => {
    if (open) {
      setErrorMsg(null)
      if (initialOrganization && !selectedOrganization) {
        setSelectedOrganization(initialOrganization)
      }
      if (initialDivision && !selectedDivision) {
        setSelectedDivision(initialDivision)
      }
      if (initialBlockId && !selectedBlockId) {
        setSelectedBlockId(initialBlockId)
      }
    }
  }, [open])

  // Reset range selection when dialog opens or hierarchy filters change
  useEffect(() => {
    setRangeMode('all')
    setCardRangeInput('')
    setShowCardList(false)
  }, [open, selectedOrganization, selectedDivision, selectedBlockId])

  // Fetch count whenever hierarchy filter changes
  useEffect(() => {
    if (!open) return
    if (!selectedOrganization) {
      setCardCount(null)
      setCardItems([])
      return
    }

    let isMounted = true
    setLoadingCount(true)
    setErrorMsg(null)

    System.instance.ePlantation.tph
      .bulkCardCount({
        organizationId: selectedOrganization,
        divisionId: selectedDivision || undefined,
        blockId: selectedBlockId || undefined,
      })
      .then((res) => {
        if (!isMounted) return
        const count = res.data?.response?.count ?? 0
        const cards = res.data?.response?.cards || []
        setCardCount(count)
        setCardItems(cards)
      })
      .catch((err) => {
        if (!isMounted) return
        console.error('Error fetching bulk card count:', err)
        setErrorMsg('Gagal memuat jumlah kartu. Pastikan koneksi server tersedia.')
        setCardCount(null)
        setCardItems([])
      })
      .finally(() => {
        if (isMounted) {
          setLoadingCount(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [open, selectedOrganization, selectedDivision, selectedBlockId])

  const parsedSelection: SelectionRangeResult = useMemo(() => {
    if (rangeMode === 'custom' && cardCount !== null && cardCount > 0) {
      return parseSelectionRange(cardRangeInput, cardCount)
    }
    return { indices: [] }
  }, [rangeMode, cardRangeInput, cardCount])

  const isCustomRangeInvalid =
    rangeMode === 'custom' && (!cardRangeInput.trim() || Boolean(parsedSelection.error) || parsedSelection.indices.length === 0)

  const handleClose = () => {
    if (downloading) return
    setOpen(false)
  }

  const handleDownload = async () => {
    if (!selectedOrganization || cardCount === 0 || cardCount === null || isCustomRangeInvalid) return

    try {
      setDownloading(true)
      setErrorMsg(null)

      const res = await System.instance.ePlantation.tph.bulkDownloadCards({
        organizationId: selectedOrganization,
        divisionId: selectedDivision || undefined,
        blockId: selectedBlockId || undefined,
        format,
        cardRange: rangeMode === 'custom' ? cardRangeInput.trim() : undefined,
        incrementVersion,
      })

      let filename = `Cards-TPH.${format}`
      const contentDisposition = res.headers?.['content-disposition']
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=(['"]?)([^'"\n]*?)\1/)
        if (filenameMatch && filenameMatch[2]) {
          filename = filenameMatch[2]
        }
      }

      FileDownload(res.data, filename)
      setOpen(false)
    } catch (err: any) {
      console.error('Error downloading bulk cards:', err)
      let displayError = 'Gagal mengunduh kartu. Terjadi kesalahan pada server saat memproses.'
      try {
        if (err.response?.data instanceof Blob) {
          const text = await err.response.data.text()
          const parsed = JSON.parse(text)
          if (parsed?.message?.id) {
            displayError = parsed.message.id
          } else if (parsed?.message) {
            displayError = typeof parsed.message === 'string' ? parsed.message : JSON.stringify(parsed.message)
          }
        } else if (err.response?.data?.message?.id) {
          displayError = err.response.data.message.id
        } else if (err.response?.data?.message) {
          displayError = typeof err.response.data.message === 'string' ? err.response.data.message : JSON.stringify(err.response.data.message)
        }
      } catch (parseErr) {
        // use default displayError
      }
      setErrorMsg(displayError)
    } finally {
      setDownloading(false)
    }
  }

  const versionLabel = incrementVersion ? 'versi naik (+1)' : 'versi tetap'

  const renderCardStatusAlert = () => {
    if (loadingCount) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, bgcolor: '#f4f6f8', borderRadius: 1 }}>
          <CircularProgress size={18} />
          <Typography variant="body2" color="textSecondary">
            Menghitung jumlah kartu TPH...
          </Typography>
        </Box>
      )
    }

    if (!selectedOrganization) {
      return <Alert severity="info">Silakan pilih Organisasi terlebih dahulu untuk melihat kartu yang tersedia.</Alert>
    }

    if (cardCount === 0) {
      return (
        <Alert severity="warning">
          Tidak ada kartu TPH aktif dengan kode yang ditemukan untuk kriteria filter ini.
        </Alert>
      )
    }

    if (cardCount === null || cardCount <= 0) {
      return null
    }

    if (rangeMode === 'custom') {
      if (!cardRangeInput.trim() || parsedSelection.error || parsedSelection.indices.length === 0) {
        return (
          <Alert severity="info">
            Masukkan rentang nomor kartu yang valid (1 - {cardCount}) untuk mengunduh kartu tertentu.
          </Alert>
        )
      }

      const selectedCount = parsedSelection.indices.length
      const firstIdx = parsedSelection.indices[0]
      const lastIdx = parsedSelection.indices[selectedCount - 1]
      const firstCard = cardItems.find((item) => item.index === firstIdx)
      const lastCard = cardItems.find((item) => item.index === lastIdx)

      let rangePreview = ''
      if (firstCard && lastCard && firstIdx !== lastIdx) {
        rangePreview = ` (#${firstIdx} ${firstCard.name} (${firstCard.blockCode}) – #${lastIdx} ${lastCard.name} (${lastCard.blockCode}))`
      } else if (firstCard) {
        rangePreview = ` (#${firstIdx} ${firstCard.name} (${firstCard.blockCode}))`
      }

      return (
        <Alert severity="success">
          Akan mengunduh <b>{selectedCount} kartu TPH</b> (dari total {cardCount} kartu) dalam format{' '}
          <b>{format.toUpperCase()}</b>
          {rangePreview}, {versionLabel}.
        </Alert>
      )
    }

    return (
      <Alert severity="success">
        Ditemukan <b>{cardCount} kartu TPH</b> yang siap diunduh dalam format <b>{format.toUpperCase()}</b>, {versionLabel}.
      </Alert>
    )
  }

  return (
    <MainDialog
      openCloseState={openCloseState}
      title={'Download Kartu TPH Massal'}
      maxWidth={'sm'}
      submitButtonLabel={downloading ? 'Mengunduh...' : 'Download Kartu'}
      submitButtonProps={{
        disabled:
          !selectedOrganization ||
          loadingCount ||
          downloading ||
          cardCount === 0 ||
          cardCount === null ||
          isCustomRangeInvalid,
        onClick: handleDownload,
        startIcon: downloading ? <CircularProgress size={18} color="inherit" /> : <DownloadIcon />,
      }}
      cancelButtonProps={{
        disabled: downloading,
        onClick: handleClose,
      }}
    >
      <Box sx={{ mt: 1, mb: 1 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <SelectBox
              required
              id={'bulk-card-organization'}
              name={'organization'}
              value={selectedOrganization}
              label={'Organisasi'}
              options={organizationOptions}
              placeholder={'Pilih Organisasi (Wajib)'}
              onChange={(e) => {
                const val = e.target.value as string
                setSelectedOrganization(val)
                setSelectedDivision('')
                setSelectedBlockId('')
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <SelectBox
              id={'bulk-card-division'}
              name={'division'}
              value={selectedDivision}
              label={'Divisi'}
              disabled={!selectedOrganization}
              options={combinedDivisionOptions}
              placeholder={'Semua Divisi'}
              onChange={(e) => {
                const val = e.target.value as string
                setSelectedDivision(val)
                setSelectedBlockId('')
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <SelectBox
              id={'bulk-card-block'}
              name={'blockId'}
              value={selectedBlockId}
              label={'Blok'}
              disabled={!selectedDivision}
              options={combinedBlockOptions}
              placeholder={'Semua Blok'}
              onChange={(e) => {
                const val = e.target.value as string
                setSelectedBlockId(val)
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <FormControl component="fieldset" sx={{ mt: 1 }}>
              <FormLabel component="legend" sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#333' }}>
                Format File Download
              </FormLabel>
              <RadioGroup
                row
                value={format}
                onChange={(e) => setFormat(e.target.value as 'pdf' | 'zip')}
                sx={{ mt: 0.5 }}
              >
                <FormControlLabel
                  value="pdf"
                  control={<Radio size="small" />}
                  label={<Typography variant="body2">PDF Siap Cetak (A4 - 8 Kartu / Lembar)</Typography>}
                />
                <FormControlLabel
                  value="zip"
                  control={<Radio size="small" />}
                  label={<Typography variant="body2">ZIP Gambar PNG (File Kartu Satuan)</Typography>}
                />
              </RadioGroup>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#333' }}>
                Versi Kartu
              </FormLabel>
              <RadioGroup
                value={incrementVersion ? 'increment' : 'keep'}
                onChange={(e) => setIncrementVersion(e.target.value === 'increment')}
                sx={{ mt: 0.5 }}
              >
                <FormControlLabel
                  value="keep"
                  control={<Radio size="small" />}
                  label={<Typography variant="body2">Tetap (tidak naik) — kartu yang sudah terpasang tetap berlaku</Typography>}
                />
                <FormControlLabel
                  value="increment"
                  control={<Radio size="small" />}
                  label={
                    <Typography variant="body2">
                      Naikkan versi (+1) — kartu lama tidak berlaku lagi (untuk mengganti kartu hilang/rusak)
                    </Typography>
                  }
                />
              </RadioGroup>
            </FormControl>
            {incrementVersion && (
              <Alert severity="warning" sx={{ mt: 1 }}>
                Kartu lama yang sudah terpasang di lapangan <b>tidak bisa discan lagi</b> setelah kartu baru diunduh.
                Pastikan kartu baru segera dipasang.
              </Alert>
            )}
          </Grid>

          {cardCount !== null && cardCount > 0 && (
            <Grid item xs={12}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend" sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#333' }}>
                  Kartu yang Diunduh
                </FormLabel>
                <RadioGroup
                  row
                  value={rangeMode}
                  onChange={(e) => setRangeMode(e.target.value as 'all' | 'custom')}
                  sx={{ mt: 0.5 }}
                >
                  <FormControlLabel
                    value="all"
                    control={<Radio size="small" />}
                    label={<Typography variant="body2">Semua Kartu (1 - {cardCount})</Typography>}
                  />
                  <FormControlLabel
                    value="custom"
                    control={<Radio size="small" />}
                    label={<Typography variant="body2">Kartu Tertentu (Rentang ala Word)</Typography>}
                  />
                </RadioGroup>

                {rangeMode === 'custom' && (
                  <Box sx={{ mt: 1 }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Contoh: 11-25 atau 1, 5, 11-25"
                      value={cardRangeInput}
                      onChange={(e) => setCardRangeInput(e.target.value)}
                      error={Boolean(cardRangeInput.trim()) && Boolean(parsedSelection.error)}
                      helperText={
                        cardRangeInput.trim()
                          ? parsedSelection.error || `Terpilih ${parsedSelection.indices.length} kartu`
                          : "Gunakan '-' untuk rentang dan ',' untuk pemisah (misal: 11-25 atau 1, 5, 11-25)"
                      }
                    />
                    {cardItems.length > 0 && (
                      <Box sx={{ mt: 0.75 }}>
                        <Button
                          size="small"
                          onClick={() => setShowCardList((prev) => !prev)}
                          sx={{ textTransform: 'none', px: 0.5 }}
                        >
                          {showCardList
                            ? 'Sembunyikan urutan kartu'
                            : `Lihat daftar urutan kartu (#1 - #${cardItems.length})`}
                        </Button>
                        <Collapse in={showCardList}>
                          <Box
                            sx={{
                              maxHeight: 150,
                              overflowY: 'auto',
                              border: '1px solid #e0e0e0',
                              borderRadius: 1,
                              p: 1,
                              mt: 0.5,
                              bgcolor: '#fafafa',
                            }}
                          >
                            {cardItems.map((item) => (
                              <Typography
                                key={`${item.index}-${item.code}`}
                                variant="caption"
                                display="block"
                                sx={{ lineHeight: 1.6 }}
                              >
                                #{item.index}. {item.name} ({item.blockCode}) — {item.code}
                              </Typography>
                            ))}
                          </Box>
                        </Collapse>
                      </Box>
                    )}
                  </Box>
                )}
              </FormControl>
            </Grid>
          )}

          <Grid item xs={12}>
            {renderCardStatusAlert()}

            {errorMsg && (
              <Alert severity="error" sx={{ mt: 1.5 }}>
                {errorMsg}
              </Alert>
            )}

            <Typography variant="caption" color="textSecondary" sx={{ mt: 1.5, display: 'block', fontStyle: 'italic' }}>
              {incrementVersion
                ? '* Catatan: Nomor versi cetak (Cetak ke-X) pada setiap kartu yang diunduh akan dinaikkan (+1) di database.'
                : '* Catatan: Kartu dicetak dengan versi aktif saat ini (database tidak berubah). TPH yang belum pernah dicetak otomatis menjadi versi 1.'}
            </Typography>
          </Grid>
        </Grid>
      </Box>
    </MainDialog>
  )
}

export default DownloadCardsBulkDialog

