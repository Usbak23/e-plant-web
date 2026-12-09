import React, { useEffect, useState } from 'react'
import MainDialog from '@components/main-dialog'
import SelectBox from '@components/select-box'
import { OptionProps } from '@app/model/Base'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'

export interface TPHFilterValue {
  organization?: string
  organizationName?: string
  division?: string
  divisionName?: string
  block?: string
  blockName?: string
}

export interface FilterTPHDialogProps {
  openCloseState: [boolean, (open: boolean) => void]
  value: TPHFilterValue
  onApply: (value: TPHFilterValue) => void
}

const findLabel = (options: OptionProps[], id?: string) => {
  if (!id) return undefined
  const found = options.find((option) => String(option.value) === id || String(option.id) === id)
  return typeof found?.displayValue === 'string' ? found.displayValue : undefined
}

const FilterTPHDialog: React.FC<FilterTPHDialogProps> = ({ openCloseState, value, onApply }) => {
  const [open, setOpen] = openCloseState
  const [organization, setOrganization] = useState<string>(value.organization || '')
  const [division, setDivision] = useState<string>(value.division || '')
  const [block, setBlock] = useState<string>(value.block || '')

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization })
  const blockOptions = useBlockOptions({ division })

  const allDivisionOption: OptionProps = { id: '', value: '', displayValue: 'Semua Divisi' }
  const allBlockOption: OptionProps = { id: '', value: '', displayValue: 'Semua Blok' }

  // Sync the form with the currently applied filter every time the dialog opens
  useEffect(() => {
    if (open) {
      setOrganization(value.organization || '')
      setDivision(value.division || '')
      setBlock(value.block || '')
    }
  }, [open])

  const handleApply = () => {
    onApply({
      organization: organization || undefined,
      organizationName: findLabel(organizationOptions, organization),
      division: division || undefined,
      divisionName: findLabel(divisionOptions, division),
      block: block || undefined,
      blockName: findLabel(blockOptions, block),
    })
    setOpen(false)
  }

  const handleReset = () => {
    setOrganization('')
    setDivision('')
    setBlock('')
    onApply({})
    setOpen(false)
  }

  return (
    <MainDialog
      openCloseState={openCloseState}
      title={'Filter TPH'}
      submitButtonLabel={'Terapkan'}
      submitButtonProps={{
        disabled: !organization,
        onClick: handleApply,
      }}
      cancelButtonLabel={'Reset'}
      cancelButtonProps={{
        variant: 'outlined',
        disabled: !organization && !value.organization,
        onClick: handleReset,
      }}
    >
      <Box sx={{ mt: 1, mb: 1 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <SelectBox
              required
              id={'filter-tph-organization'}
              name={'organization'}
              value={organization}
              label={'Organisasi'}
              options={organizationOptions}
              placeholder={'Pilih Organisasi'}
              onChange={(e) => {
                setOrganization(e.target.value as string)
                setDivision('')
                setBlock('')
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <SelectBox
              id={'filter-tph-division'}
              name={'division'}
              value={division}
              label={'Divisi'}
              disabled={!organization}
              options={[allDivisionOption, ...divisionOptions]}
              placeholder={'Semua Divisi'}
              onChange={(e) => {
                setDivision(e.target.value as string)
                setBlock('')
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <SelectBox
              id={'filter-tph-block'}
              name={'block'}
              value={block}
              label={'Blok'}
              disabled={!division}
              options={[allBlockOption, ...blockOptions]}
              placeholder={'Semua Blok'}
              onChange={(e) => setBlock(e.target.value as string)}
            />
          </Grid>
        </Grid>
      </Box>
    </MainDialog>
  )
}

export default FilterTPHDialog
