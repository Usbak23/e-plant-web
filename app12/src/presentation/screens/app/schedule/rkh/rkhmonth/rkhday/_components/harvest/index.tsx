import { ComponentProps } from '@app/model/ComponentProps'
import React, { ChangeEvent, MouseEvent, useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { useContext } from 'react'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import CardContent from '@mui/material/CardContent'
import CheckIcon from '@mui/icons-material/Check'
import Button from '@mui/material/Button'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import RKHHarvestTableContext, { RKHHarvestTableContextType } from './context'
import { RkhHarvestListType, RkhHarvestPagingParams, RkhHarvestType } from '@app/model/RkhHarvest'
import Container from '@mui/material/Container'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getRKHHarvestPaging } from '@domain/redux/e-plantation/rkh-harvest/actions'
import Table from '@components/table'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import makeStyles from '@mui/styles/makeStyles'
import routes from '@presentation/Routes'
import Link from '@components/link'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import IconButton from '@mui/material/IconButton'
import LoadingButton from '@mui/lab/LoadingButton'
import Access from '@domain/utils/accesses'
import EmptyStateModule from '@app/presentation/components/empty-state'
import isEmpty from 'lodash/isEmpty'
import { filteryears, fixedIntoThreeNumbers } from '@app/presentation/utils/data'
import { Theme } from '@mui/material/styles'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import RKHSummary from '@app/presentation/components/summary-rkh'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: "#F6F6F6",
    marginTop: -20,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#F6F6F6",
    color: '#000',
    fontSize: '12px'
  },
  textAlign: 'center'
}));

const useStyles = makeStyles((theme: Theme) => ({
  customMarginList: {
    [theme.breakpoints.up('md')]: {
      marginTop: 12,
    },
    [theme.breakpoints.down('md')]: {
      marginTop: 0
    }
  }
}))

const SearchHarvest: React.FC<ComponentProps> = props => {
  const context = useContext<RKHHarvestTableContextType>(RKHHarvestTableContext)
  const refreshTable = useRefreshTable(RKHHarvestTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Blok', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        block: (activeLabel === 'Blok') || (activeLabel === '') ? event.target.value : '',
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
        block: advancedSearches.find((advanced) => advanced.label === 'Blok')?.value!,
      }
    })
  }, [advancedSearches])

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

// sorting component
const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<RKHHarvestTableContextType>(RKHHarvestTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: RkhHarvestPagingParams['sort']) => {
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
                onClick={() => handleClickItem('code:asc')}
                sx={{
                  backgroundColor:
                    selected === 'code:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'code:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Kode Blok A-Z</Typography>
                {selected === 'code:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('code:desc')}
                sx={{
                  backgroundColor:
                    selected === 'code:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'code:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Kode Blok Z-A</Typography>
                {selected === 'code:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}
const ExportCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.rkh.exportDetailCsvStatus
  const [openError, setError] = React.useState(false)
  const params = props.router.query as { rkhId: string, divisionId: string }
  const rkhHarvestDetail = props.db.ePlantation.rkhHarvest?.RKHHarvestDetail?.data
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rkh.exportDetailRKHCsv({ id: params?.rkhId }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rkh.clearStateExportDetailRKHCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
      >Export .xls</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor RKH Detail?'}
        message={'RKH Detail akan diekspor dalam format.xls'}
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
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={openError}
          title={'Periksa internet atau server anda'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
    </>
  )
}
const SubActivitiesToolbar: React.FC<ComponentProps> = props => {
  return (
    <Box className={'mt-8 mb-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Box mr={25} />
      <SearchHarvest {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <ExportCsvButton {...props} />
    </Box>
  )
}

const RKHHarvestTable: React.FC<ComponentProps> = props => {
  const context = useContext<RKHHarvestTableContextType>(RKHHarvestTableContext)
  const refreshTable = useRefreshTable(RKHHarvestTableContext)
  const q = props.router.query as { divisionId: string, rkhId: string, noRkh: string }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const detailRkhDay = props.db.ePlantation?.rkh?.rkhDetail?.data
  const numberRkh = detailRkhDay?.rkh?.numberRkh
  // const rkhId = detailRkhDay?.rkh?.id
  const rkhId = q?.rkhId
  const query = createQueryTable<RkhHarvestListType, RkhHarvestPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort,
    block: context.state.params?.block,
    rkhId: q?.rkhId,
  }, getRKHHarvestPaging)
  const c = useStyles()

  const roleName = (objForeman: any) => {
    if (!objForeman || !objForeman.name) {
      return '-'
    }
    
    const name = objForeman.name || ''
    const nip = objForeman.nip ? ` - ${objForeman.nip}` : ''
    const role = objForeman.role?.name ? ` - ${objForeman.role.name}` : ''
    return `${name}${nip}${role}`.trim() || '-'
  }

  return (
    <Table
      Context={RKHHarvestTableContext}
      data={query}
      columns={[
        {
          render(row: RkhHarvestListType) {
            return (
              <TableCard style={{ display: 'flex', justifyContent: 'space-between' }}>
                <TableCardRow col={2.5}>
                  <Typography variant={'subtitle2'}>Sub Aktivitas</Typography>
                  <Typography className={'font-semibold'}>
                    <Link href={routes.rkh + `/${q.divisionId}` + `/${q?.rkhId}` + `/harvest/${row?.id}/?noRkh=${q?.noRkh}`} style={{ textDecoration: "none", color: "#F0B10D" }}>{row?.subActivity || 'Panen'}</Link>
                  </Typography>
                </TableCardRow>
                <TableCardRow col={2.5}>
                  <Typography variant={'subtitle2'}>Blok</Typography>
                  <Typography className={'font-semibold'}>{row?.akp?.block?.code || '-'}</Typography>
                </TableCardRow>
                <TableCardRow col={2.125}>
                  <Typography variant={'subtitle2'}>Kilogram</Typography>
                  <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.kilogram)}</Typography>
                </TableCardRow>
                <TableCardRow col={2.125}>
                  <Typography variant={'subtitle2'}>Tahun Tanam</Typography>
                  <BootstrapTooltip
                    title={(row?.akp?.block?.plantingYear && row?.akp?.block?.plantingYear?.length > 2) ? (row?.akp?.block?.plantingYear || []).reduce(
                      (prev: any, current: any) =>
                        prev ? prev + ', ' + current : current, ''
                    ) : ''}
                    placement="bottom-start" arrow
                  >
                    <Typography className={'font-semibold'}>{filteryears(row?.akp?.block?.plantingYear)}</Typography>
                  </BootstrapTooltip>
                </TableCardRow>
                <TableCardRow col={2.5}>
                  <Typography variant={'subtitle2'}>Mandor</Typography>
                  <Typography className={'font-semibold'}>{roleName(row?.bkm?.foreman)}</Typography>
                </TableCardRow>
                <TableCardRow col={2.5} className={c.customMarginList}>
                  <Typography variant={'subtitle2'}>Luas Ha Rencana</Typography>
                  <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.planHectareArea)}</Typography>
                </TableCardRow>
                <TableCardRow col={2.5} className={c.customMarginList}>
                  <Typography variant={'subtitle2'}>Luas Ha Realisasi</Typography>
                  <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.realizationHectareArea)}</Typography>
                </TableCardRow>
                <TableCardRow col={2.125} className={c.customMarginList}>
                  <Typography variant={'subtitle2'}>Total Hk Rencana</Typography>
                  <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.totalHkPlan)}</Typography>
                </TableCardRow>
                <TableCardRow col={2.125} className={c.customMarginList}>
                  <Typography variant={'subtitle2'}>Total Hk Realisasi</Typography>
                  <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.totalHkRealization)}</Typography>
                </TableCardRow>
                <TableCardRow col={2.5} />
              </TableCard>

            )
          }
        }
      ]}
      localization={{
        body: {
          emptyDataSourceMessage: (
            <EmptyStateModule orgName={'RKH  Panen'} moduleName={'Lengkapi Taksasi'} {...props} />
          )
        }
      }}
    />
  )
}

const RKHHarvest: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<RkhHarvestListType, Partial<RkhHarvestPagingParams>>>({ refreshKey: 0 })
  const q = props.router.query as { divisionId: string, rkhId: string }
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <RKHHarvestTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <SubActivitiesToolbar {...props} />
        <RKHSummary {...props} />
        {
          q?.rkhId !== undefined && (
            <RKHHarvestTable {...props} />
          )
        }
      </Container>
    </RKHHarvestTableContext.Provider>
  )
}

export default RKHHarvest


