import {ComponentProps} from "@app/model/ComponentProps";
import Container from '@mui/material/Container'
import React from 'react'
import Paper from '@mui/material/Paper'
import Typography from "@mui/material/Typography";
import Button from '@mui/material/Button'
import makeStyles from '@mui/styles/makeStyles'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText';
import {
  DivisionAreaIcon,
  OrganisasiNameIcon,
  MasterIcon,
  ModelIcon,
  TahunTanamIcon2,
  PersonResponsibleIcon
} from "@app/presentation/components/icons";
import {Theme} from '@mui/material/styles'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType';
import routes from '@app/presentation/Routes';
import {ItemType} from "@app/model/Item";
import CreateOrEditItemDialogDialog from "../_components/create-or-edit-Item";
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CheckUp from "./checkup";
import Maintenance from "./maintenance";
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import Access from "@domain/utils/accesses";
import {useAccessValue} from "@domain/utils/hooks/access";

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

const EditItemButton: React.FC<ComponentProps & {data: ItemType}> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      <CreateOrEditItemDialogDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        initEditValue={props.data}
        callback={() => {
          props.dispatch.ePlantation.item.getItemDetail({id: props.router.query.id! as string})
        }}
      />
    </div>
  )
}


const DeleteItemButton: React.FC<ComponentProps> = ({dispatch, ...props}) => {
  const statusNetwork = networkStatus()

  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const error = props.db.ePlantation?.item.deleteStatus.error as HTTPErrorType

  const handleClose = () => {
    dispatch.ePlantation.item.clearStateDeleteItem()
    setOpenDialog(false)
  }
  const handleDelete = async () => {
    const q = props.router.query as {id: string}
    try {
      await dispatch.ePlantation.item.deleteItem({id: q.id}).unwrap()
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
        title={`Apakah Anda yakin akan menghapus Item?`}
        message={'Menghapus Item akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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
        title={'Item berhasil dihapus!'}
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
              title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Anda tidak dapat menghapus Item!'}
              message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Item mempunyai Aktivitas Harian di dalamnya, hapus seluruh aktivitas harian untuk melanjutkan'}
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


const VehiclItemHeaderScreen: React.FC<ComponentProps> = props => {
  const {loading, error, data} = props.db.ePlantation.item.itemDetail
  const classes = useStyles()
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  return (
    <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
      <div className={'flex-col md:flex-row flex'}>
        <Typography variant={'h3'} component={'h2'}>
          {data ? `${data?.name} - ${data?.serialNumber} - ${data?.organization?.name}` : '-'}
        </Typography>
        <div className="flex-grow" />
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
              <DeleteItemButton {...props} />
            </Button>
          </>
        }
      </div>
      <Grid container spacing={0} mt={2}>
        <Grid item xs={12} md={4}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <DivisionAreaIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            {/* <Box>
              <ListItemText
                primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Item Kategori"
                secondary={data?.itemMaster?.categoryItem?.name || '-'}
              />
            </Box> */}
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Item Kategori</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.itemMaster?.categoryItem?.name || '-'}</Typography>
            </div>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <MasterIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            {/* <Box>
              <ListItemText
                primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Master Item"
                secondary={data?.itemMaster?.name || '-'}
              />
            </Box> */}
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Master Item</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.itemMaster?.name || '-'}</Typography>
            </div>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <OrganisasiNameIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            {/* <Box>
              <ListItemText
                primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Organisasi"
                secondary={data?.organization?.name || '-'}
              />
            </Box> */}
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Organisasi</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.organization?.name || '-'}</Typography>
            </div>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <ModelIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            {/* <Box>
              <ListItemText
                primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Model"
                secondary={data?.model || '-'}
              />
            </Box> */}
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Model</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.model || '-'}</Typography>
            </div>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <TahunTanamIcon2
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            {/* <Box>
              <ListItemText
                primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Tahun Pembelian"
                secondary={data?.yearOfPurchase || '-'}
              />
            </Box> */}
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Pembelian</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.yearOfPurchase || '-'}</Typography>
            </div>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box p={1} display="flex" alignItems="flex-start">
            <ListItemAvatar className={classes.widthAvatar}>
              <PersonResponsibleIcon
                style={{
                  width: 40,
                  height: 40
                }}
              />
            </ListItemAvatar>
            {/* <Box>
              <ListItemText
                primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                secondaryTypographyProps={{
                  variant: 'caption', fontStyle: 'italic'
                }}
                primary="Penanggung Jawab"
                secondary={data?.personResponsible?.name || '-'}
              />
            </Box> */}
            <div>
              <Typography variant={"subtitle1"} fontWeight={'bold'}>Penanggung Jawab</Typography>
              <Typography variant={'subtitle2'} fontStyle={'italic'}>{data?.personResponsible?.name || '-'}</Typography>
            </div>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  )
}

const VehicleItemTabs: React.FC<ComponentProps> = props => {
  const [value, setValue] = React.useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <React.Fragment>
      <Tabs value={value} onChange={handleChange} className={'my-6'}>
        <Tab label="Aktivitas Harian" sx={{fontSize: '16px'}} {...a11yProps(0)} />
        <Tab label="Maintenance" sx={{fontSize: '16px'}} {...a11yProps(1)} />
      </Tabs>
      <TabPanel value={value} index={0}>
        <CheckUp {...props} />
      </TabPanel>
      <TabPanel value={value} index={1}>
        <Maintenance {...props} />
      </TabPanel>
    </React.Fragment>
  )
}

const VehicleItemScreen: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false}>
      <VehiclItemHeaderScreen {...props} />
      <VehicleItemTabs {...props} />
    </Container>
  )
}

export default VehicleItemScreen


interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
function TabPanel(props: TabPanelProps) {
  const {children, value, index, ...other} = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}