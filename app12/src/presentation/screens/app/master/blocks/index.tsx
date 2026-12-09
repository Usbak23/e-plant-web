import {ComponentProps} from '@app/model/ComponentProps'
import React, {ChangeEvent, Component, MouseEvent, useEffect} from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import {BlockPagingParams, BlockType} from '@app/model/Block'
import {getBlockPaging} from '@domain/redux/e-plantation/block/actions'
import Table from '@components/table'
import BlockTableContext, {BlockTableContextType} from './context'
import Link from '@components/link'
import routes from '@presentation/Routes'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import {LoadingButton} from '@mui/lab'
import CreateOrEditBlockDialog from '@presentation/screens/app/master/blocks/_components/create-or-edit-dialog'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType'
import GeojsonRenderedDialog from '@components/geojson-rendered-dialog'
import {GeoJSON} from 'geojson'
import Tooltip, {tooltipClasses, TooltipProps} from "@mui/material/Tooltip";
import {styled} from '@mui/material/styles';
import MapArea from '@app/presentation/components/geojson-openlayer'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import FilterOrgDivBlockDialog from './_components/filter-org-div-blog-dialog'
import MainDialog from '@app/presentation/components/main-dialog'

const BootstrapTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} arrow classes={{popper: className}} />
))(({theme}) => ({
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

const CreateBlockButton: React.FC<ComponentProps & {division?: string, organization?: string}> = (props) => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(BlockTableContext)
  const cardDataDivision = () => {
    props.dispatch.ePlantation.division.getDivisionDetail({id: props.router.query?.id as string})
  }
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-8'}>Tambah Blok</Button>
      <CreateOrEditBlockDialog
        openCloseState={openCloseState}
        callback={() => {
          refreshTable()
          if (props.division) {
            cardDataDivision()
          }
        }}
        isDetail={Boolean(props.division)}
        initEditValue={{
          division: {
            id: props.division!,
            organization: {
              id: props.organization!,
            }
          }
        } as BlockType}
        {...props} />
    </>
  )
}

const SearchBlocks: React.FC<ComponentProps> = (props) => {
  const context = React.useContext<BlockTableContextType>(BlockTableContext)
  const refreshTable = useRefreshTable(BlockTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'Kode Blok', value: null},
    {label: 'Divisi', value: null}
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        code: (activeLabel === 'Kode Blok') || (activeLabel === '') ? event.target.value : '',
        divisionName: activeLabel === 'Divisi' ? event.target.value : '',
      }
    })
  }
  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return {...prev, value: ''}
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    const codeValue = advancedSearches.find((advanced) => advanced.label === 'Kode Blok')?.value!;
    const divisionValue = advancedSearches.find((advanced) => advanced.label === 'Divisi')?.value!;
    
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        code: codeValue,
        divisionName: divisionValue,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Kode Blok')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Divisi')?.value
  ])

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
          if (advanced.label === 'Kode Blok') {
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

const SortBlocks: React.FC<ComponentProps> = (props) => {
  const context = React.useContext<BlockTableContextType>(BlockTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon
      className={'ml-5 text-right justify-end'}
      sx={{color: 'inherit'}}
    >
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )
  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: BlockPagingParams['sort']) => {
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
                onClick={() => handleClickItem('code:asc')}
                sx={{
                  backgroundColor:
                    selected === 'code:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'code:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Kode Blok A-Z</Typography>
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
                <Typography sx={{color: 'inherit'}}>Kode Blok Z-A</Typography>
                {selected === 'code:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor:
                    selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>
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
                <Typography sx={{color: 'inherit'}}>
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

const ExportBlocksCsvButton: React.FC<ComponentProps> = (props) => {
  const statusNetwork = networkStatus()
  const {data, loading, error} = props.db.ePlantation.block.exportCsvStatus
  const dataListBlock = props.db.ePlantation.block.blocksPaging.data
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.block.exportBlocksCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setError(true)
      setOpen(false)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.block.clearStateExportBlocksCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        variant={'contained'}
        disabled={dataListBlock?.docs?.length === 0}
      >
        Export .csv
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Blok?'}
        message={'Data Blok akan diekspor dalam format.csv'}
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

const FilterBlock: React.FC<ComponentProps> = props => {
  const openCloseStateFilterBlock = React.useState(false)
  const [openFilterBlock, setOpenFilterBlock] = openCloseStateFilterBlock
  return (
    <>
      <Button onClick={() => setOpenFilterBlock(true)} className={'whitespace-nowrap px-8'}>Filter</Button>
      {
        <FilterOrgDivBlockDialog {...props} openCloseState={openCloseStateFilterBlock} />
      }
    </>
  )
}

const BlocksToolbar: React.FC<ComponentProps & {title?: string, division?: string, organization?: string, isDetailDiv?: boolean}> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      blockManage: useAccessValue(roleModules, Access.BLOCK_MANAGE),
    },
  }
  return (
    <Box
      className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
    >
      <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap'}>{props.title || 'Blok'}</Typography>
      <Box mr={30} />
      <SearchBlocks {...props} />
      <Box mr={1} />
      <SortBlocks {...props} />
      <Box mr={1} />
      {
        props?.isDetailDiv ?
          undefined
          :
          <>
            <FilterBlock {...props} />
            <Box mr={1} />
          </>
      }
      {
        !props.isDetailDiv &&
        <>
          <ExportBlocksCsvButton {...props} />
          <Box mr={1} />
        </>
      }
      {access?.master?.blockManage &&
        <CreateBlockButton {...props} division={props.division} organization={props.organization} />
      }
    </Box>
  )
}

const DeleteBlockButton: React.FC<
  ComponentProps & {
    data: BlockType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = (props) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.block.clearStateDeleteBlock()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.block
        .deleteBlock({id: props.data.id})
        .unwrap()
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
        title={`Anda yakin ingin menghapus Blok?`}
        message={
          `Menghapus blok akan menghapus data di dalamnya dan tidak dapat dikembalikan.`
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



const BlocksTable: React.FC<ComponentProps & {division?: string, organization?: string}> = ({router, ...props}) => {
  const statusNetwork = networkStatus()
  const context = React.useContext<BlockTableContextType>(BlockTableContext)
  const refreshTable = useRefreshTable(BlockTableContext)
  const [geoJSON, setGeoJSON] = React.useState<GeoJSON | null>(null)
  const [dialogGeoJSON, openDialogGeoJson] = React.useState(false)
  const [dialogEdit, setDialogEdit] = React.useState(false)
  const [open, setOpen] = React.useState(false);
  const [selectedRow, selectRow] = React.useState<BlockType | null>(null)
  const [selectedRowCode, setSelectedRowCode] = React.useState<BlockType['code'] | null>(null)
  const [doNotHaveGeoJSON, confirmDoNotHaveGeoJson] = React.useState(false)

  useEffect(() => {
    refreshTable()
  }, [context.state.params?.organizations?.toString(), context?.state?.params?.divisions?.toString(), context?.state?.params?.blocks?.toString()])

  const query = createQueryTable<BlockType, BlockPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    code: context.state.params?.code,
    division: props.division,
    divisionName: context.state.params?.divisionName,
    organizations: context.state?.params?.organizations?.toString() || "",
    divisions: context?.state?.params?.divisions?.toString() || "",
    blocks: context?.state?.params?.blocks?.toString() || ""
  }, getBlockPaging)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.block.deleteStatus?.error as HTTPErrorType

  const filterVarieties = (params: any) => {
    const objTemp = {0: '', 1: ''}
    if (params.length <= 2) {
      return params.join(', ')
    } else if (params.length >= 3) {
      for (let i = 0; i < params.length; i++) {
        if (i === 0) {
          objTemp[0] = params[i]
        }
        if (i === 1) {
          objTemp[1] = params[i]
        }
      }
      return `${objTemp[0]}, ${objTemp[1]}...`
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      blockManage: useAccessValue(roleModules, Access.BLOCK_MANAGE),
    },
  }

  interface FilterBlockType {
    data: BlockType,
    title?: string | undefined,
    id: string,
    openCloseState: boolean,
  }

  // const filterBlockWithTable: React.FC<FilterBlockType> = ({data, title}) => {
  //   if (data) {
  //     const dataTress = [[props['plantingYear']], [data['totalTreeEachYear']], [data['blockAreaEachYear']]] || []
  //     return (
  //       <MainDialog
  //         openCloseState={[open, setOpen]}
  //         title={title}
  //         closeButtonProps={{
  //           onClick: () => {
  //             setOpen(!open)
  //           }
  //         }}
  //       >

  //       </MainDialog>

  //     )
  //   }

  // }


  return (
    <div className={``}>
      <Table
        Context={BlockTableContext}
        data={query}
        columns={[
          {
            render(row: BlockType) {
              return (
                <TableCard
                  style={{display: 'flex', justifyContent: 'space-between'}}
                >
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Nama Blok</Typography>
                    <Link
                      href={routes.blocks + `/${row.id}`}
                      color={'#F0B10D'}
                      className={'no-underline font-semibold'}
                    >
                      {row?.code || '-'}
                    </Link>
                  </TableCardRow>
                  {
                    !props.division && (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Divisi</Typography>
                        <Typography className={'font-semibold'}>{row?.division?.name || '-'}</Typography>
                      </TableCardRow>
                    )
                  }
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Koordinat</Typography>
                    <Button
                      variant={'text'}
                      size={'small'}
                      sx={{
                        color: '#1390F2',
                        padding: 0,
                        minWidth: 0
                      }}
                      onClick={() => {
                        if (row?.geoJson?.type) {
                          setSelectedRowCode(row?.code)
                          setGeoJSON(row.geoJson)
                          openDialogGeoJson(true)
                        } else {
                          confirmDoNotHaveGeoJson(true)
                        }
                      }}
                    >{row?.code || '-'}</Button>
                  </TableCardRow>
                  {
                    !props.division ? (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Jumlah TPH</Typography>
                        <Typography className={'font-semibold'}>
                          {row?.tphs || 0}
                        </Typography>
                      </TableCardRow>
                    ) : (
                      <TableCardRow col={1.5}>
                        <Typography variant={'subtitle2'}>Jumlah TPH</Typography>
                        <Typography className={'font-semibold'}>
                          {row?.tphs || 0}
                        </Typography>
                      </TableCardRow>
                    )
                  }
                  {/* {
                    !props.division ? (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Varietas</Typography>
                        <BootstrapTooltip
                          title={(row?.varieties && row?.varieties?.length > 2) ? (row?.varieties || []).reduce(
                            (prev: any, current: any) =>
                              prev ? prev + ', ' + current : current, ''
                          ) : ''}
                          placement="bottom-start" arrow>
                          <Typography className={'font-semibold'} sx={{ display: 'flex', flexDirection: 'column' }}>
                            {
                              filterVarieties(row?.varieties)
                            }
                          </Typography>
                        </BootstrapTooltip>
                      </TableCardRow>
                    ) : (
                      <TableCardRow col={2}>
                        <Typography variant={'subtitle2'}>Varietas</Typography>
                        <BootstrapTooltip
                          title={(row?.varieties && row?.varieties?.length > 2) ? (row?.varieties || []).reduce(
                            (prev: any, current: any) =>
                              prev ? prev + ', ' + current : current, ''
                          ) : ''}
                          placement="bottom-start" arrow>
                          <Typography className={'font-semibold'} sx={{ display: 'flex', flexDirection: 'column' }}>
                            {
                              filterVarieties(row?.varieties)
                            }

                          </Typography>
                        </BootstrapTooltip>
                      </TableCardRow>
                    )
                  } */}
                  {
                    !props.division ? (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Luas Blok</Typography>
                        <Typography className={'font-semibold'}>
                          {`${row?.blockArea} Ha` || '-'}
                        </Typography>
                      </TableCardRow>
                    ) :
                      (
                        <TableCardRow col={1.5}>
                          <Typography variant={'subtitle2'}>Luas Blok</Typography>
                          <Typography className={'font-semibold'}>
                            {`${row?.blockArea} Ha` || '-'}
                          </Typography>
                        </TableCardRow>
                      )
                  }
                  {
                    !props.division ?
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>Tahun Tanam</Typography>
                        <Typography className={'font-semibold'}>
                          <BootstrapTooltip
                            title={(row?.plantingYear && row?.plantingYear?.length > 2) ? (row?.plantingYear || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                              {
                                filterVarieties(row?.plantingYear) || '-'
                              }

                            </Typography>
                          </BootstrapTooltip>
                        </Typography>
                      </TableCardRow>
                      :
                      <TableCardRow col={1.5}>
                        <Typography variant={'subtitle2'}>Tahun Tanam</Typography>
                        <Typography className={'font-semibold'}>
                          <BootstrapTooltip
                            title={(row?.plantingYear && row?.plantingYear?.length > 2) ? (row?.plantingYear || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                              {
                                filterVarieties(row?.plantingYear) || '-'
                              }

                            </Typography>
                          </BootstrapTooltip>
                        </Typography>
                      </TableCardRow>
                  }
                  {
                    !props.division ?
                      (
                        <TableCardRow col={1}>
                          <Typography variant={'subtitle2'}>Jumlah Pokok</Typography>
                          <BootstrapTooltip
                            title={(row?.totalTreeEachYear && row?.totalTreeEachYear?.length > 2) ? (row?.totalTreeEachYear || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                              {
                                filterVarieties(row?.totalTreeEachYear) || '-'
                              }

                            </Typography>
                          </BootstrapTooltip>
                        </TableCardRow>
                      )
                      :
                      (
                        <TableCardRow col={1.5}>
                          <Typography variant={'subtitle2'}>Jumlah Pokok</Typography>
                          <BootstrapTooltip
                            title={(row?.totalTreeEachYear && row?.totalTreeEachYear?.length > 2) ? (row?.totalTreeEachYear || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                              {
                                filterVarieties(row?.totalTreeEachYear) || '-'
                              }

                            </Typography>
                          </BootstrapTooltip>
                        </TableCardRow>
                      )
                  }
                  {
                    !props.division ?
                      (
                        <TableCardRow col={1}>
                          <Typography variant={'subtitle2'}>Luas per TT</Typography>
                          <BootstrapTooltip
                            title={(row?.blockAreaEachYear && row?.blockAreaEachYear?.length > 2) ? (row?.blockAreaEachYear || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                              {
                                filterVarieties(row?.blockAreaEachYear) || '-'
                              }
                            </Typography>
                          </BootstrapTooltip>
                        </TableCardRow>
                      )
                      :
                      (
                        <TableCardRow col={1.5}>
                          <Typography variant={'subtitle2'}>Luas per TT</Typography>
                          <BootstrapTooltip
                            title={(row?.blockAreaEachYear && row?.blockAreaEachYear?.length > 2) ? (row?.blockAreaEachYear || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                              {
                                filterVarieties(row?.blockAreaEachYear) || '-'
                              }
                            </Typography>
                          </BootstrapTooltip>
                        </TableCardRow>
                      )
                  }
                  {
                    !props.division ? (
                      <TableCardRow col={1}>
                        <Typography variant={'subtitle2'}>SPH</Typography>
                        <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                          {
                            row?.sph
                          }
                        </Typography>
                      </TableCardRow>
                    ) : (
                      <TableCardRow col={2}>
                        <Typography variant={'subtitle2'}>SPH</Typography>
                        <Typography className={'font-semibold'} sx={{display: 'flex', flexDirection: 'column'}}>
                          {
                            row?.sph
                          }
                        </Typography>
                      </TableCardRow>
                    )
                  }
                  {access?.master?.blockManage &&
                    <TableCardRow col={0.5}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton onClick={() => {
                          selectRow(row)
                          setDialogEdit(true)
                        }}>
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteBlockButton {...props} data={row} router={router} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            },
          },
        ]}
      />
      {/* <GeojsonRenderedDialog
        geoJSON={geoJSON!}
        openCloseState={[dialogGeoJSON, openDialogGeoJson]}
        title={`Peta ${selectedRowCode}`}
        submitButtonLabel={'Tutup'}
        submitButtonProps={{
          onClick: () => {
            openDialogGeoJson(false)
          }
        }}
      /> */}
      {geoJSON &&
        <MapArea
          // @ts-ignore
          geoJSON={geoJSON!}
          openCloseState={[dialogGeoJSON, openDialogGeoJson]}
          title={`Peta ${selectedRowCode}`}
          submitButtonLabel={'Tutup'}
          submitButtonProps={{
            onClick: () => {
              openDialogGeoJson(false)
            }
          }}
        />
      }
      <ConfirmationDialog
        open={doNotHaveGeoJSON}
        title={'Blok ini tidak memiliki GeoJSON'}
        variant={'error'}
        onClickOuterDialog={() => confirmDoNotHaveGeoJson(false)}
      />
      {access?.master?.blockManage &&
        <CreateOrEditBlockDialog
          {...props}
          router={router}
          openCloseState={[dialogEdit, setDialogEdit]}
          isEdit={true}
          initEditValue={selectedRow!}
          callback={refreshTable}
        />
      }
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ""}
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
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ""}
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
        title={'Blok berhasil dihapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          },
        }}
      />
    </div>
  )
}

interface BlockScreenProps extends ComponentProps {
  title?: string
  division?: string
  organization?: string
  isDetailDiv?: boolean
}
export const BlocksScreen: React.FC<BlockScreenProps> = (props) => {
  const [state, updateContext] = React.useState<
    TableState<BlockType, Partial<BlockPagingParams>>
  >({refreshKey: 0})

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      blockRead: useAccessValue(roleModules, Access.BLOCK_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.blockRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.blockRead])

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    access?.master?.blockRead ?
      <BlockTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <BlocksToolbar {...props} title={props.title || ''} division={props.division} organization={props.organization} isDetailDiv={props.isDetailDiv} />
          <BlocksTable {...props} division={props.division} organization={props.organization} />
        </Container>
      </BlockTableContext.Provider>
      :
      <></>
  )
}

export default BlocksScreen
