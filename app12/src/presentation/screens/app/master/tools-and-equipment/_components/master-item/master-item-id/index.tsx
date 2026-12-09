import {ComponentProps} from "@app/model/ComponentProps";
import Container from "@mui/material/Container";
import React, {useEffect} from "react";
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import makeStyles from '@mui/styles/makeStyles'
import CreateOrEditCategoryItemDialog from '../_components/create-or-edit-master-item'
import {HTTPErrorType} from '@app/model/ResponseType';
import ConfirmationDialog from '@components/confirmation-dialog'
import routes from '@app/presentation/Routes';
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import {TotalPokokIcon, OrganisasiNameIcon} from "@app/presentation/components/icons";
import ListItemAvatar from '@mui/material/ListItemAvatar'
import {TableState} from "@domain/utils/hooks/material-table";
import ItemTableContext from "../../item/context";
import {ItemPagingParams, ItemType} from '@app/model/Item'
import {MasterItemType} from "@app/model/MasterItem";
import Item from "../../item";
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

const EditItemButton: React.FC<ComponentProps & {data: MasterItemType}> = props => {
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
          props.dispatch.ePlantation.masterItem.getMasterItemDetail({id: props.router.query.id! as string})
        }}
      />
    </div>
  )
}

const DeleteMasterItemButton: React.FC<ComponentProps> = ({dispatch, ...props}) => {
  const statusNetwork = networkStatus()

  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const error = props.db.ePlantation?.masterItem.deleteStatus.error as HTTPErrorType

  const handleClose = () => {
    dispatch.ePlantation.masterItem.clearStateDeleteMasterItem()
    setOpenDialog(false)
  }
  const handleDelete = async () => {
    const q = props.router.query as {id: string}
    try {
      await dispatch.ePlantation.masterItem.deleteMasterItem({id: q.id}).unwrap()
      setDialogSuccess(true)
      setOpenDialog(false)
    } catch (e) {
      setOpenDialog(false)
      setDialogError(true)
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
        title={`Apakah Anda yakin akan menghapus Master Item?`}
        message={'Menghapus Master Item akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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
        title={'Master Item berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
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
              title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Anda tidak dapat menghapus Master Item!'}
              message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Master Item mempunyai item di dalamnya, hapus seluruh item untuk melanjutkan'}
              variant={'error'}
              onClickOuterDialog={() => setDialogError(true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick(): void | Promise<void> {
                  setDialogError(false)
                }
              }}
            />
          ) :
          (
            <ConfirmationDialog
              disableOuterClick
              open={errorDelete}
              title={'Error'}
              message={error?.message || 'Terjadi kesalahan'}
              variant={error?.severity}
              onClickOuterDialog={() => setDialogError(true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick(): void | Promise<void> {
                  setDialogError(false)
                }
              }}
            />
          )
      }
    </>
  )

}


const MasterItemHeaderScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const {data} = props.db.ePlantation.masterItem.masterItemDetail
  const masterItemId = props.router.query?.id as string

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  useEffect(() => {
    if (masterItemId) {
      props.dispatch.ePlantation.masterItem.getMasterItemDetail({id: masterItemId})
    }
  }, [masterItemId])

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
              <EditItemButton
                data={data}
                {...props}
                router={props.router}
              />
            </Button>
            <Button size="small" variant="outlined" sx={{mx: 2}} className={classes.buttonDeleteHeader}>
              <DeleteMasterItemButton {...props} />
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
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Jumlah Item</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.totalItems || 0}</Typography>
            </div>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  )
}




const MasterItemDetailScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<ItemType, Partial<ItemPagingParams>>>({refreshKey: 0})
  const iId = props.router.query as {id: string}

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    <Container maxWidth={false}>
      <ItemTableContext.Provider value={{state, updateContext}}>
        <MasterItemHeaderScreen {...props} />
      </ItemTableContext.Provider>
      {iId.id ? <Item {...props} title={'Item'} itemMaster={iId.id} isDetailItem={true} /> : <Typography variant={'h3'}>Loading</Typography>}
    </Container>
  )
}

export default MasterItemDetailScreen