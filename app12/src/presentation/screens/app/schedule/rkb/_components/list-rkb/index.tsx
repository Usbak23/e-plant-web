import React, {
  ChangeEvent,
  MouseEvent,
  useContext,
  useEffect,
  useState
} from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { RKBPagingParams, RKBType } from '@app/model/RKB'
import { TableState } from '@domain/utils/hooks/material-table'
import RKBTableContext, { RKBTableContextType } from './context'
import Container from '@mui/material/Container'
import { monthList, fixedTwoNum } from '@app/presentation/utils/data'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import makeStyles from '@mui/styles/makeStyles'
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import {
  DivisionAreaIcon,
  CalendarIcon,
  OrganisasiPinkIcon
} from "@app/presentation/components/icons"
import { DivisionType } from '@app/model/Division'
import { BlockType } from '@app/model/Block'
import { SubActivityType } from '@app/model/SubActivity'
import Typography from '@mui/material/Typography'
import SelectBox from '@app/presentation/components/select-box'
import { useTypeSubActivityRKT } from '@domain/redux/e-plantation/rkt/hook'
import {
  Button,
  CircularProgress,
  ListItemIcon,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow
} from '@mui/material'
import SearchBox, { AdvancedSearch } from '@app/presentation/components/search-box'
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import EmptyStateModule from '@app/presentation/components/empty-state'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import * as _ from "lodash"
import routes from '@app/presentation/Routes'
import { OptionProps } from '@app/model/Base'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import Tooltip,
{
  tooltipClasses,
  TooltipProps
} from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import { Theme } from '@mui/material/styles'
import { filteryears } from '@app/presentation/utils/data'
import LoadingButton from '@mui/lab/LoadingButton'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: "#F6F6F6",
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#F6F6F6",
    color: '#000',
    fontSize: '12px'
  },
  textAlign: 'center'
}));

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
  subContent: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  sizeEmptyStateIcon: {
    '& svg': {
      fontSize: 400
    }
  },
  customDisable: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: '#515151',
      background: "#E5E5E5",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiSvgIcon-root": {
      display: "none !important"
    }
  },
}))

const SortingButton: React.FC<ComponentProps> = (props) => {
  const context = useContext<RKBTableContextType>(RKBTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon
      className={'ml-5 text-right justify-end'}
      sx={{ color: 'inherit' }}
    >
      <CheckCircleOutline fontSize={'small'} />
    </ListItemIcon>
  )
  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: RKBPagingParams['sort']) => {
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
                onClick={() => handleClickItem('rkbBlocks_blockCode:asc')}
                sx={{
                  backgroundColor:
                    selected === 'rkbBlocks_blockCode:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'rkbBlocks_blockCode:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Blok A-Z</Typography>
                {selected === 'rkbBlocks_blockCode:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('rkbBlocks_blockCode:desc')}
                sx={{
                  backgroundColor:
                    selected === 'rkbBlocks_blockCode:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'rkbBlocks_blockCode:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Blok Z-A</Typography>
                {selected === 'rkbBlocks_blockCode:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const RKBCardScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props.router.query as { divisionId: string, month: string, year: string }
  const detailDivision = props.db.ePlantation.division.divisionDetail.data
  const employeeDetail = props.db.ePlantation.employee.employeeDetail.data
  return (
    <div className='grid'>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={c.widthAvatar}>
                <OrganisasiPinkIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40,
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Nama Organisasi"
                  // @ts-ignore
                  secondary={detailDivision?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={c.widthAvatar}>
                <DivisionAreaIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  // @ts-ignore
                  secondary={detailDivision?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={c.widthAvatar}>
                <CalendarIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tahun"
                  // @ts-ignore
                  secondary={q?.year || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'}>
              <ListItemAvatar className={c.widthAvatar}>
                <CalendarIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Bulan"
                  // @ts-ignore
                  secondary={q?.month || '-'}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )
}

interface RKBScreenProps extends ComponentProps {
  division?: DivisionType['id']
  block?: BlockType['id']
  title?: string
  subActivity?: SubActivityType['id']
}

const FilterSubActivity: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const [typeSubActivity, selectTypeSubActivity] = React.useState("")
  const [subActivity, selectSubActivity] = React.useState("")
  const divisionDetail = props.db.ePlantation.division.divisionDetail.data
  const context = useContext<RKBTableContextType>(RKBTableContext)
  const q = props.router?.query as { divisionId: string, year?: string, month?: string }
  const optionTypeSubactivity = useTypeSubActivityRKT()
  const year = q?.year ? new Date(q.year) : new Date()
  const monthSelected = monthList?.filter((r) => r?.displayValue === q?.month)?.map((r) => r?.id)?.toString()

  const useSubActivitiOptionsByCategoryNorma = (category?: string): OptionProps<string, string, string>[] => {
    const categories = props.db.ePlantation?.baseAndNorm?.listNormSubActivity?.data
    const data = categories?.activity?.filter(e => e?.subActivity?.category === category)?.map(e => ({
      id: e.subActivity?.id || "",
      value: e.subActivity?.id || "",
      displayValue: e.subActivity?.name || ""
    }))
    return data || []
  }
  async function getDetailRkb() {
    await props.dispatch.ePlantation.rkb.getRKBDetail({
      divisionId: q?.divisionId || '',
      month: monthSelected! || '',
      year: q?.year || '',
      subActivityId: context?.state?.params?.subActivityId,
    }).unwrap()
  }
  const [open, setOpenDialog] = React.useState(false)
  // const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.rkb.clearStateDeleteRKB()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.rkb.deleteRKB({
        divisionId: q?.divisionId,
        year: q?.year,
        month: monthSelected,
        subActivityId: context?.state?.params?.subActivityId
      }).unwrap()
      setOpenDialog(false)
      getDataTable()
      getDetailRkb()
      // props.openCloseSuccess[1](true)
    } catch (e) {
      // setDialogError(true)
    }
  }
  async function getDataTable() {
    try {
      // await props.dispatch.ePlantation.gardenTonnage.clearStateGetGardentonnagePaging()
      await props.dispatch.ePlantation.rkb.getRKBPaging({
        divisionId: q?.divisionId || '',
        month: monthSelected! || '',
        year: q?.year || '',
        subActivityId: context?.state?.params?.subActivityId,
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort,
        blockCode: context?.state?.params?.blockCode,
        materialName: context?.state?.params?.materialName
      }).unwrap()
    } catch (e) {
      // setErrorDataTable(false)
    }
  }
  useEffect(() => {
    if (divisionDetail?.organization?.id) {
      props?.dispatch?.ePlantation?.baseAndNorm?.getNormSubActivityList({ organizationId: divisionDetail?.organization?.id, year: year.getFullYear() })
      // props.dispatch.ePlantation.rkt.detailNorma({ organizationId: divisionDetail?.organization?.id, year: year.getFullYear() })
    }
  }, [divisionDetail?.organization?.id])

  const optionSubactivity = useSubActivitiOptionsByCategoryNorma(typeSubActivity)
  const detailRkb = props.db.ePlantation.rkb.rkbDetail.data
  const errRkb = props.db.ePlantation.rkb.rkbDetail.error
  const { data } = props.db.ePlantation.rkb.rkbsPaging
  const [error, setError] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)
  const [stateLoadingUbah, setStateLoadingUbah] = useState(false)
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkbManage: useAccessValue(roleModules, Access.RKB_MANAGE),
    },
  }
  return (
    <>
      <Grid container spacing={1}>
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'typeSubActivity'}
            name={'typeSubActivity'}
            onChange={(event) => {
              const val = event.target.value as string
              selectTypeSubActivity(val)
              selectSubActivity('')
            }}
            sx={{ height: '34px' }}
            value={typeSubActivity}
            label={'Jenis Sub Aktivitas'}
            options={optionTypeSubactivity}
            placeholder={'Pilih Jenis Sub Aktivitas'}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'subActivity'}
            name={'subActivity'}
            onChange={(event) => {
              const val = event.target.value as string
              selectSubActivity(val)
            }}
            sx={{ height: '34px' }}
            className={typeSubActivity === "" ? c?.customDisable : ""}
            value={subActivity}
            label={'Sub Aktivitas'}
            options={optionSubactivity}
            placeholder={'Pilih Sub Aktivitas'}
            disabled={typeSubActivity === ""}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Grid container spacing={1}>
            <Grid item xs={12} md={3} >
              <Button style={{ width: "100%" }} disabled={(!subActivity || !typeSubActivity)} type={'button'} className="mt-5 w-100" onClick={(e: any) => {
                context.updateContext({
                  ...context.state,
                  params: {
                    ...context.state?.params,
                    subActivityId: subActivity,
                    typeSubActivityId: typeSubActivity
                  }
                })
              }}>
                Pilih RKB
              </Button>
            </Grid>
            {access?.schedule?.rkbManage &&
              <>
                <Grid item xs={12} md={3}>
                  <LoadingButton
                    style={{ width: "100%" }}
                    disabled={(!context?.state?.params?.subActivityId || errRkb || !detailRkb?.id)}
                    type={'button'}
                    className="mt-5"
                    loading={stateLoadingUbah}
                    variant={'contained'}
                    color={'primary'}
                    onClick={async (e: any) => {
                      setStateLoadingUbah(true)
                      try {
                        await props.router?.push(
                          {
                            pathname: `${routes.rkb}/${q?.divisionId}/create-edit/`,
                            query: {
                              year: q?.year,
                              month: q?.month,
                              subActivityId: context?.state?.params?.subActivityId || detailRkb?.id,
                              rkbId: detailRkb?.id || '',
                              typeSubActivityId: context?.state?.params?.typeSubActivityId || detailRkb?.subActivity?.category!
                            }
                          }
                        )
                      } catch (e) {
                        setError(true)
                      } finally {
                        setStateLoadingUbah(false)
                      }
                    }}>
                    Ubah RKB
                  </LoadingButton>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Button style={{ width: "100%" }} disabled={(!context?.state?.params?.subActivityId || errRkb || !detailRkb?.id)} type={'button'} className="mt-5" onClick={(e: any) => {
                    setOpenDialog(true)
                  }}>
                    Hapus RKB
                  </Button>
                </Grid>
                <Grid item xs={12} md={3}>
                  <LoadingButton
                    style={{ width: "100%" }}
                    disabled={(!context?.state?.params?.subActivityId || data?.docs?.length !== 0)}
                    type={'button'}
                    className="mt-5"
                    loading={stateLoading}
                    variant={'contained'}
                    color={'primary'}
                    onClick={async (e: any) => {
                      setStateLoading(true)
                      try {
                        await props.router?.push(
                          {
                            pathname: `${routes.rkb}/${q?.divisionId}/create-edit/`,
                            query: {
                              year: q?.year,
                              month: q?.month,
                              subActivityId: context?.state?.params?.subActivityId || detailRkb?.id,
                              typeSubActivityId: context?.state?.params?.typeSubActivityId || detailRkb?.subActivity?.category!
                            }
                          }
                        )
                      } catch (e) {
                        setError(true)
                      } finally {
                        setStateLoading(false)
                      }
                    }}>
                    Tambah RKB
                  </LoadingButton>
                </Grid>
              </>
            }
          </Grid>
        </Grid>
      </Grid>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus RKB?`}
        message={
          'Menghapus RKB akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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
    </>
  )
}

const SearchSubActivity: React.FC<ComponentProps> = props => {
  const context = useContext<RKBTableContextType>(RKBTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Blok', value: null },
    { label: 'Nama Material', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        blockCode: (activeLabel === 'Nama Blok') || (activeLabel === '') ? event.target.value : '',
        materialName: (activeLabel === 'Nama Material') ? event.target.value : '',
      },
    })
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
  }
  React.useEffect(() => {
    if (context?.state?.params?.typeSubActivityId === "Rawat") {
      setAdvancedSearches([
        { label: 'Nama Blok', value: null },
        { label: 'Nama Material', value: null }
      ])
    } else {
      setAdvancedSearches([
        { label: 'Nama Blok', value: null },
      ])
    }

  }, [context?.state?.params?.typeSubActivityId])

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return { ...prev, value: '' }
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      context.updateContext({
        ...context.state,
        params: {
          ...context.state?.params,
          blockCode: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
          materialName: advancedSearches.find((advanced) => advanced.label === 'Nama Material')?.value!,
        }
      })
    }, 300)
    return () => clearTimeout(timeoutId)
  }, [advancedSearches])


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
          if (advanced.label === 'Nama Blok') {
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
    }} />
}

const RKBToolbar: React.FC<RKBScreenProps> = props => {
  return (
    <Box >
      <FilterSubActivity {...props} />
      <Box mr={1} />
      <Box
        className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
      >
        <SearchSubActivity {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
        <Box mr={1} />
        <SummaryRKBButton {...props} />
      </Box>
    </Box>
  )
}

const SummaryRKBButton: React.FC<ComponentProps> = (props) => {
  const [stateLoading, setStateLoading] = useState(false)
  const [error, setError] = useState(false)
  const q = props.router?.query as { divisionId: string, year: string, month: string }
  return (
    <>
      <LoadingButton
        type={'submit'}
        loading={stateLoading}
        variant={'contained'}
        color={'primary'}
        onClick={async () => {
          setStateLoading(true)
          try {
            await props?.router?.push(`${routes.rkb}/${q?.divisionId}/summary/?year=${q?.year}&month=${q?.month}`)
          } catch (e) {
            setError(true)
          } finally {
            setStateLoading(false)
          }
        }
        }
        className={'whitespace-nowrap px-10'}
      >
        Lihat RKB
      </LoadingButton>
    </>
  )
}

const CreateRKBButton: React.FC<ComponentProps> = (props) => {
  const q = props.router?.query as { divisionId: string, year: string, month: string }
  const context = useContext<RKBTableContextType>(RKBTableContext)
  const openCloseState = React.useState(false)
  const [error, setError] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)
  const [typeSubActivity, selectTypeSubActivity] = React.useState("")
  const [subActivity, selectSubActivity] = React.useState("")
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <LoadingButton
        type={'submit'}
        loading={stateLoading}
        variant={'contained'}
        color={'primary'}
        className={'whitespace-nowrap px-4'}
        onClick={async () => {
          setStateLoading(true)
          try {
            await props.router.push({
              pathname: routes.rkb + '/' + q.divisionId + '/create-edit',
              query: {
                year: q.year,
                month: q.month
              }
            })
          } catch (e) {
            setError(true)
          } finally {
            setStateLoading(false)
          }
        }
        }
      >
        Tambah RKB
      </LoadingButton>
    </>
  )
}
const RKBTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const s = useStyles()
  const q = props.router?.query as { divisionId: string, year: string, month: string }
  const monthSelected = monthList?.filter((r) => r?.displayValue === q?.month)?.map((r) => r?.id)?.toString()
  const [selectedRow, selectRow] = React.useState<any>()
  const [open, setOpenDialog] = React.useState(false)
  const [openDialogDetail, setOpenDialogDetail] = React.useState(false)
  const context = useContext<RKBTableContextType>(RKBTableContext)
  const handleClickOpen = () => {
    setOpenDialogDetail(!openDialogDetail);
  };
  const error = props.db.ePlantation.gardenTonnage.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const [curPage, setCurPage] = React.useState(0)
  const [errorDataTable, setErrorDataTable] = React.useState(false)
  async function getDataTable() {
    try {
      await props.dispatch.ePlantation.rkb.getRKBPaging({
        divisionId: q?.divisionId || '',
        month: monthSelected! || '',
        year: q?.year || '',
        subActivityId: context?.state?.params?.subActivityId,
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort,
        blockCode: context?.state?.params?.blockCode,
        materialName: context?.state?.params?.materialName
      }).unwrap()
    } catch (e) {
      setErrorDataTable(false)
    }
  }
  async function getDetailRkb() {
    try {
      await props.dispatch.ePlantation.rkb.getRKBDetail({
        divisionId: q?.divisionId || '',
        month: monthSelected! || '',
        year: q?.year || '',
        subActivityId: context?.state?.params?.subActivityId,
      }).unwrap()
        ?.then((e) => {
          setErrorDataTable(false)
        })
        ?.catch((err) => {
          setErrorDataTable(true)
        })
    } catch (e) {
      setErrorDataTable(true)
    }
  }
  const { data, loading } = props.db?.ePlantation?.rkb?.rkbsPaging
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q?.divisionId && q?.year && q?.month && context?.state?.params?.subActivityId) {
        getDataTable()
        getDetailRkb()
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [q?.divisionId, q?.year, q?.month, context?.state?.params?.page, context?.state?.params?.limit, context?.state?.params?.sort, context?.state?.params?.subActivityId, context?.state?.params?.blockCode, context?.state?.params?.materialName])
  const tableHead = context?.state?.params?.typeSubActivityId === "Rawat" ? ["Sub Aktivitas", "Blok", "Tahun Tanam", "Luas Blok", "Rasio", "Jumlah Ha", "HK/Ha", "Jumlah HK"] :
    ["Sub Aktivitas", "Blok", "Tahun Tanam", "Luas Blok", "Volume Fisik Kg", "Janjang", "BJR", "Yield", "HK/Ha", "Jumlah Hk"]

  const numberOfLengTable = data?.docs.map((e) => e?.rkbMaterials?.length)
  const materialHeaders = (numLength: number[]) => {
    const temp = []
    let tempNumber = 0
    for (let i = 0; i < numLength?.length; i++) {
      if (numLength[i] > tempNumber) {
        tempNumber = numLength[i]
      }
    }
    if (tempNumber > 0) {
      for (let i = 0; i < tempNumber; i++) {
        const tempObj = {
          material: `Material ${i + 1}`,
          totalMaterial: `Jumlah Material`,
          totalPrice: `Total Biaya`
        }
        temp.push(tempObj)
      }
    }
    return temp
  }
  const headerName = materialHeaders(numberOfLengTable)
  const materialBodys = (numLength: number[], row: any) => {
    const temp = []
    let tempNum = 0;
    for (let i = 0; i < numLength.length; i++) {
      if (numLength[i] > tempNum) {
        tempNum = numLength[i]
      }
    }

    if (tempNum > 0) {
      for (let i = 0; i < tempNum; i++) {
        const tempObj = (
          <React.Fragment key={i}>
            <TableCell className={s.td}>{row[i]?.rawMaterial?.name || '-'}</TableCell>
            <TableCell className={s.td}>{row[i]?.qty || '0'}</TableCell>
          </React.Fragment>
        )
        temp.push(tempObj)
      }
    }
    return temp
  }
  return (
    (context?.state?.params?.subActivityId) && !errorDataTable ?
      <>
        {
          data?.docs && data?.docs.length > 0 ?
            <>
              <div style={{ display: 'grid' }}>
                <TableContainer component={Paper} sx={{ marginTop: 4 }}>
                  <Table size="small" aria-label="simple table" style={{ position: "relative" }}>
                    <TableHead >
                      <TableRow sx={{ background: "#E5E5E5", }}>
                        {tableHead.map((r, index) => (
                          <React.Fragment key={index}>
                            <TableCell className={s.th} rowSpan={2}>{r}</TableCell>
                          </React.Fragment>
                        ))}
                        {
                          headerName.map((e, index) => {
                            return (
                              <React.Fragment key={index}>
                                <TableCell className={s.th} rowSpan={2}>{e.material}</TableCell>
                                <TableCell className={s.th} rowSpan={2}>{e.totalMaterial}</TableCell>
                              </React.Fragment>
                            )
                          })
                        }
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {
                        data?.docs?.map((row: any, i: any) => (
                          <TableRow
                            key={row?.block?.id! + `${i}`}
                            sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                          >
                            <TableCell className={s.td} component="th" scope="row">
                              {row?.rkb?.subActivity?.name || ''}
                            </TableCell>
                            <TableCell className={s.td} >{row?.block?.code || ''}</TableCell>
                            <TableCell className={s.td} style={{ whiteSpace: "pre-wrap" }}>
                              <BootstrapTooltip
                                title={(row.block?.plantingYear && row.block?.plantingYear?.length > 2) ? (row.block?.plantingYear || []).reduce(
                                  (prev: string, current: string) =>
                                    prev ? prev + ', ' + current : current, ''
                                ) : ''}
                                placement="bottom-start" arrow
                              >
                                <Typography sx={{ display: 'flex', flexDirection: 'column' }}>
                                  {
                                    filteryears(row?.block?.plantingYear)
                                  }
                                </Typography>
                              </BootstrapTooltip>
                            </TableCell>
                            <TableCell className={s.td} >{(row?.block?.blockArea === null || row?.block?.blockArea === undefined) ? '0' : fixedTwoNum(row?.block?.blockArea)}</TableCell>
                            {
                              context?.state?.params?.typeSubActivityId === "Rawat" &&
                              <TableCell className={s.td} >{(row?.ratio === null || row?.ratio === undefined) ? '0' : fixedTwoNum(row?.ratio)}</TableCell>
                            }
                            <TableCell className={s.td} >{(row?.qty === null || row?.qty === undefined) ? '0' : fixedTwoNum(row?.qty)}</TableCell>
                            {
                              context?.state?.params?.typeSubActivityId === "Panen" &&
                              <>
                                <TableCell className={s.td} >{(row?.janjang === null || row?.janjang === undefined) ? '0' : fixedTwoNum(row?.janjang)}</TableCell>
                                <TableCell className={s.td} >{(row?.bjr === null || row?.bjr === undefined) ? '0' : fixedTwoNum(row?.bjr)}</TableCell>
                                <TableCell className={s.td} >{(row?.yield === null || row?.yield === undefined) ? '0' : fixedTwoNum(row?.yield)}</TableCell>
                              </>
                            }
                            <TableCell className={s.td} >{(row?.hkPerHa === null || row?.hkPerHa === undefined) ? '0' : fixedTwoNum(row?.hkPerHa)}</TableCell>
                            <TableCell className={s.td} >{(row?.hkAmmount === null || row?.hkAmmount === undefined) ? '0' : fixedTwoNum(row?.hkAmmount)}</TableCell>
                            {materialBodys(numberOfLengTable, row?.rkbMaterials)}
                          </TableRow>
                        ))
                      }
                      {
                        loading && (
                          <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
                            <TableCell className={'text-center'} colSpan={12} >
                              <CircularProgress sx={{
                                position: 'absolute',
                              }}
                              />
                            </TableCell>
                          </TableRow>
                        )
                      }
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  {...props}
                  component="div"
                  rowsPerPageOptions={[
                    { value: 10, label: "10" },
                    { value: 20, label: "20" },
                    { value: 30, label: "30" },
                  ]}

                  rowsPerPage={context?.state?.params?.limit || 10}
                  count={data?.totalDocs || 0}
                  page={curPage}
                  onPageChange={(e, page) => {
                    context.updateContext({
                      ...context.state,
                      params: {
                        ...context.state?.params,
                        page: (page) + 1,
                      }
                    })
                    setCurPage(page)
                  }}
                  onRowsPerPageChange={(e) => {
                    const val = e?.target?.value as string
                    context.updateContext({
                      ...context.state,
                      params: {
                        ...context.state?.params,
                        limit: _.parseInt(val) || 0,
                        page: 1
                      }
                    })
                    setCurPage(0)
                  }}
                />
                {statusNetwork === 'Offline' ?
                  <ConfirmationDialog
                    disableOuterClick
                    variant={error?.severity || 'error'}
                    open={openCloseDeleteError[0]}
                    title={'Periksa internet atau server anda'}
                    message={error?.errorDetail?.message || '-'}
                    onClickOuterDialog={() => openCloseDeleteError[1](true)}
                    primaryButtonProps={{
                      label: 'Ok',
                      onClick: () => {
                        openCloseDeleteError[1](false)
                      }
                    }}
                  />
                  :
                  <ConfirmationDialog
                    disableOuterClick
                    variant={error?.severity || 'error'}
                    open={openCloseDeleteError[0]}
                    title={error?.errorDetail?.title || 'Error'}
                    message={error?.errorDetail?.message || '-'}
                    onClickOuterDialog={() => openCloseDeleteError[1](true)}
                    primaryButtonProps={{
                      label: 'Ok',
                      onClick: () => {
                        openCloseDeleteError[1](false)
                      }
                    }}
                  />
                }
                <ConfirmationDialog
                  disableOuterClick
                  variant={'success'}
                  open={openCloseDeleteSuccess[0]}
                  title={'RKB berhasil dihapus!'}
                  onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
                  primaryButtonProps={{
                    label: 'Ok',
                    onClick: () => {
                      getDataTable()
                      openCloseDeleteSuccess[1](false)
                    }
                  }}
                />
              </div>
            </>
            :
            < EmptyStateModule orgName='RKB' moduleName='' {...props} />
        }
      </>
      :
      < EmptyStateModule orgName='RKB' moduleName='' {...props} />
  )
}
const RKBListScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<RKBType, Partial<RKBPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkbRead: useAccessValue(roleModules, Access.RKB_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rkbRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rkbRead])

  useEffect(() => {
    return () => {
      updateContext({
        refreshKey: 0,
        params: { ...state.params, typeSubActivityId: "", subActivityId: "" }
      })
    }
  }, [])
  return (
    access?.schedule?.rkbRead ?
      <RKBTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <RKBCardScreen {...props} />
          <RKBToolbar {...props} />
          <RKBTable {...props} />
        </Container>
      </RKBTableContext.Provider>
      :
      <></>
  )
}

export default RKBListScreen