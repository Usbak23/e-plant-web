import React, {useEffect} from "react";
import {ComponentProps} from "@app/model/ComponentProps";
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import makeStyles from '@mui/styles/makeStyles'
import Container from '@mui/material/Container'
import CreateOrEditCategoryItemDialog from '../_components/create-or-edit-category-item'
import {CategoryItemType} from '@app/model/CategoryItem';
import {HTTPErrorType} from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import routes from '@app/presentation/Routes';
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText';
import {TotalPokokIcon, OrganisasiNameIcon} from "@app/presentation/components/icons";
import MasterItemScreen from '@presentation/screens/app/master/tools-and-equipment/_components/master-item'
import {MasterItemPagingParams} from "@app/model/MasterItem";
import {TableState} from '@domain/utils/hooks/material-table'
import {getMasterItemPaging} from "@domain/redux/e-plantation/master-item/actions";
import MasterItemTableContext, {MasterItemTableContextType} from '@presentation/screens/app/master/tools-and-equipment/_components/master-item/context'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import MenuItem from '@mui/material/MenuItem'

// temporary
import Table from '@components/table'
import Link from '@components/link'
import IconButton from '@mui/material/IconButton'
import CreateOrEditMasterItemDialog from '@app/presentation/screens/app/master/tools-and-equipment/_components/master-item/_components/create-or-edit-master-item'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import MasterItemListTableContext, {MasterItemListTableContextType} from "./context";
import {MasterItemList} from '@app/model/MasterItem'
import Access from "@domain/utils/accesses";
import {useAccessValue} from "@domain/utils/hooks/access";
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

type Theme = any

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  buttonDeleteHeader: {
    background: '#E95675',
    color: '#FFF',
    border: 'none'
  },
  cardHeader: {
    background: "rgba(196, 196, 196, 0.12)"
  },
  fontHeader: {
    p: theme.typography.subtitle2
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
  subContent2: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  iconInCard: {
    fill: 'transparent !important'
  },
  widthAvatar: {
    minWidth: 53,
  }
}))


const EditCategoryItemButton: React.FC<ComponentProps & {data: CategoryItemType}> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      <CreateOrEditCategoryItemDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        initEditValue={props.data}
        callback={() => {
          props.dispatch.ePlantation.categoryItem.getCategoryItemDetail({id: props.router.query.id as string})
        }}
      />
    </div>
  )
}

// Delete CategoryItem component
const DeleteCategoryItemButton: React.FC<ComponentProps> = ({dispatch, ...props}) => {
  const statusNetwork = networkStatus()

  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const error = props.db.ePlantation?.categoryItem.deleteStatus.error as HTTPErrorType

  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.categoryItem.clearStateDeleteCategoryItem()
  }
  const handleDelete = async () => {
    const q = props.router.query as {id: string}
    try {
      await dispatch.ePlantation.categoryItem.deleteCategoryItem({id: q.id}).unwrap()
      setDialogSuccess(true)
      setOpenDialog(false)
    } catch (e) {
      setDialogError(true)
      setOpenDialog(false)
    }
  }
  return (
    <>
      <div onClick={() => setOpenDialog(true)}>
        Hapus
      </div>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Apakah Anda yakin akan menghapus Item Kategori?`}
        message={'Menghapus Item Kategori akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        onClickOuterDialog={() => setOpenDialog(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant="success"
        title={'Item Kategori berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            handleClose()
            props.router.push(routes.toolsAndEquipment)
          }
        }}
      />
      {
        statusNetwork === 'Offline' || error?.code === "409" ?
          (
            <ConfirmationDialog
              disableOuterClick
              open={errorDelete}
              variant={'error'}
              title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Anda tidak dapat menghapus Item Kategori!'}
              message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Item Kategori mempunyai Master Item di dalamnya, hapus seluruh Master Item untuk melanjutkan.'}
              onClickOuterDialog={() => setDialogError(false)}
              primaryButtonProps={{
                label: 'Ok',
                onClick(): void | Promise<void> {
                  setDialogError(false)
                }
              }}
            />
          )
          :
          (
            <ConfirmationDialog
              variant={error?.severity}
              disableOuterClick
              open={errorDelete}
              title={error?.message || 'Error'}
              message={error?.message || 'Terjadi kesalahan'}
              onClickOuterDialog={() => setDialogError(false)}
              primaryButtonProps={{
                label: 'Ok',
                onClick(): void | Promise<void> {
                  setDialogError(false)
                  if (error?.code === 403 || error?.message === "you're not allowed to access") {
                    props?.router?.replace("/404")
                  }
                }
              }}
            />
          )

      }
    </>
  )

}

const CategoryItemHeaderScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const {loading, error, data} = props.db.ePlantation.categoryItem.categoryItemDetail
  const categoryItemId = props.router.query?.id as string

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }

  useEffect(() => {
    if (categoryItemId) {
      props.dispatch.ePlantation.categoryItem.getCategoryItemDetail({id: categoryItemId})
    }
  }, [categoryItemId])

  return (
    <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
      <div className={'flex-col md:flex-row flex'}>
        <Typography variant={'h3'} component={'h2'}>
          {data?.name || '-'}
        </Typography>
        <div className={'flex-grow'} />
        {access?.master?.toolAndEquipmentManage &&
          <>
            <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
              <EditCategoryItemButton
                data={data}
                {...props}
                router={props.router}
              />
            </Button>
            <Button size="small" variant="outlined" sx={{mx: 2}} className={classes.buttonDeleteHeader}>
              <DeleteCategoryItemButton {...props} />
            </Button>
          </>
        }
      </div>
      <Grid container spacing={0} mt={2}>
        <Grid item xs={12} md={6}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <OrganisasiNameIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Deskripsi</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.description || '-'}</Typography>
            </div>
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <TotalPokokIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            <div>
              <Typography variant="subtitle1" fontWeight={'bold'}>Total Master Item</Typography>
              <Typography variant="subtitle2" fontStyle={'italic'}>{data?.totalMasterItem || 0}</Typography>
            </div>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  )
}

const CategoriItemDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<MasterItemList, Partial<MasterItemPagingParams>>>({refreshKey: 0})
  const q = props.router.query as {id: string}
  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])
  return (
    <Container maxWidth={false}>
      <MasterItemListTableContext.Provider value={{state, updateContext}}>
        <CategoryItemHeaderScreen {...props} />
      </MasterItemListTableContext.Provider>
      {q.id ? <MasterItemScreen {...props} title={'Master Item'} categoryItem={q?.id} isDetailMaterial={true} /> : <Typography variant={'h3'}>Loading</Typography>}
    </Container>
  )
}

export default CategoriItemDetailScreen