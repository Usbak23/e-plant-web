import React, {useEffect, useRef, useState} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {EmployeePagingParams, EmployeeType} from '@app/model/Employee'
import {TableState} from '@domain/utils/hooks/material-table'
import EmployeeTableContext from '@presentation/screens/app/my-profile/context'
import Container from '@mui/material/Container'
import Avatar from '@mui/material/Avatar'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Tooltip, {tooltipClasses, TooltipProps} from "@mui/material/Tooltip";
import {styled} from '@mui/material/styles';
import Button from '@app/presentation/components/button'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import Link from '@app/presentation/components/link'
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog'
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import ArrowForwardIosOutlinedIcon from '@mui/icons-material/ArrowForwardIosOutlined';
import MyProfileUpdatePass from '@app/presentation/screens/app/my-profile/_components/update-password'
import {useFormik} from 'formik'
import {CardMedia} from '@mui/material'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import MyProfileUpdateEmail from '@app/presentation/screens/app/my-profile/_components/update-email'
import {HTTPErrorType} from '@app/model/ResponseType'
import Box from '@mui/material/Box'
import * as _ from 'lodash'
import routes from '@app/presentation/Routes'
import CircularProgress from '@mui/material/CircularProgress'
import {useReactToPrint} from 'react-to-print'
import {PrintScreen} from '@presentation/screens/app/my-profile/print/index'
import Resizer from "react-image-file-resizer";
import {makeStyles} from '@mui/styles'
import {Theme} from '@mui/material/styles'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {useRouter} from 'next/router'

const useStyles = makeStyles((theme: Theme) => ({
  customBorderRight: {
    [theme.breakpoints.up('md')]: {
      borderRight: "1px solid #C4C4C4",
    },
    [theme.breakpoints.down('md')]: {
      borderRight: "none",
    }
  },
}))


const BootstrapTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} arrow classes={{popper: className}} />
))(({theme}) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
  textAlign: 'center'
}));

interface EmployeeInfoProps extends ComponentProps {
  printing?: boolean
}

export const MyProfileApprove: React.FC<EmployeeInfoProps> = props => {
  const currentUser = props?.db?.user?.currentUser?.data
  return (
    <div>
      <Typography variant={'h2'} className="my-6">Penanggung Jawab</Typography>
      {currentUser?.approvals?.length > 0 ? currentUser?.approvals?.map((row: any, i: any) =>
        <div key={i} className="mb-2">
          <TableCard style={{
            background: props?.printing ? '#F5F5F5' : 'white', borderRadius: 8
          }}
          >
            {!props?.printing ?
              <>
                <TableCardRow col={3}>
                  <Typography variant={'subtitle2'}>Nama Penanggung Jawab</Typography>
                  <Link
                    className={'font-semibold no-underline'}
                    color={!props?.router?.asPath?.includes("print") ? '#F0B10D' : '#24272B'}
                  >
                    {row?.name || '-'}
                  </Link>
                </TableCardRow>
                <TableCardRow col={3}>
                  <Typography variant={'subtitle2'}>Peran</Typography>
                  <Typography className={'font-semibold'}>{row?.role?.name}</Typography>
                </TableCardRow>
              </>
              :
              <>
                <div style={{display: "flex"}}>
                  <div style={{marginRight: 50}}>
                    <Container>
                      <Typography variant={'subtitle2'}>Nama Penanggung Jawab</Typography>
                      <Link
                        className={'font-semibold no-underline'}
                        color={!props?.router?.asPath?.includes("print") ? '#F0B10D' : '#24272B'}
                      >
                        {row?.name || '-'}
                      </Link>
                    </Container>
                  </div>
                  <div>
                    <Container>
                      <Typography variant={'subtitle2'}>Peran</Typography>
                      <Typography className={'font-semibold'}>{row?.role?.name}</Typography>
                    </Container>
                  </div>
                </div>
              </>
            }
          </TableCard>
        </div>
      )
        :
        <div>
          <Typography variant="h3" className={'font-semibold my-10'}>Tidak Ada Data</Typography>
        </div>
      }
    </div>
  )
}

export const MyProfileWorkerSpace: React.FC<EmployeeInfoProps> = props => {
  const currentUser = props?.db?.user?.currentUser?.data

  const arrayOrg = currentUser?.userDivisions?.map((r: any) => {
    const container: any = {};
    container.orgId = r?.division?.organization?.id
    container.orgName = r?.division?.organization?.name
    return container
  })
  const arrayOrgUniq = _.uniqBy(arrayOrg, 'orgId')
  const arrayWorkerSpace = arrayOrgUniq?.map((r: any, i: any) => {
    const container: any = {}
    container.orgId = r?.orgId
    container.orgName = r?.orgName
    container.divId = currentUser?.userDivisions?.filter((row: any, index: any) => row?.division?.organization?.id === r?.orgId)
    return container
  })
  return (
    <div>
      <Typography variant={'h2'} className="my-6">Lingkup Kerja</Typography>
      {arrayWorkerSpace?.length > 0 ? arrayWorkerSpace?.map((row: any, i: any) =>
        <div key={i} className="mb-2">
          <TableCard style={{
            background: props?.printing ? '#F5F5F5' : 'white', borderRadius: 8
          }}
          >
            {!props?.printing ?
              <>
                <TableCardRow col={3}>
                  <div>
                    <Typography variant={'subtitle2'}>Organisasi</Typography>
                    <Link
                      className={'font-semibold no-underline'}
                      color={!props?.router?.asPath?.includes("print") ? '#F0B10D' : '#24272B'}
                    >
                      {row?.orgName || '-'}
                    </Link>
                  </div>
                </TableCardRow>
                <TableCardRow col={3}>
                  <div>
                    <Typography variant={'subtitle2'}>Divisi</Typography>
                    <Typography className={'font-semibold'} sx={{whiteSpace: "pre-wrap"}}>{row?.divId?.map((r: any) => r?.division?.name)?.join("\n") || ''}</Typography>
                  </div>
                </TableCardRow>
              </>
              :
              <>
                <div style={{display: "flex"}}>
                  <div style={{marginRight: 50}}>
                    <Container>
                      <Typography variant={'subtitle2'}>Organisasi</Typography>
                      <Link
                        className={'font-semibold no-underline'}
                        color={!props?.router?.asPath?.includes("print") ? '#F0B10D' : '#24272B'}
                      >
                        {row?.orgName || '-'}
                      </Link>
                    </Container>
                  </div>
                  <div>
                    <Container>
                      <Typography variant={'subtitle2'}>Divisi</Typography>
                      <Typography className={'font-semibold'} sx={{whiteSpace: "pre-wrap"}}>{row?.divId?.map((r: any) => r?.division?.name)?.join("\n") || '-'}</Typography>
                    </Container>
                  </div>
                </div>
              </>
            }
            {/* Command Due To Change process */}
            {/* <TableCardRow col={3}>
              <Container>
                <Typography variant={'subtitle2'}>Blok</Typography>
                <Typography className={'font-semibold'} sx={{ whiteSpace: "pre-wrap" }}>{row?.divId?.map((r: any) => r?.division?.blocks?.map((res: any) => res?.code)?.join("\n")) || ''}</Typography>
              </Container>
            </TableCardRow> */}
            {/* Command Due To Change process */}
            {/* <TableCardRow col={3}>
              <Container>
                <Typography variant={'subtitle2'}>TPH</Typography>
                <Typography className={'font-semibold'} sx={{ whiteSpace: "pre-wrap" }}>{row?.divId?.map((r: any) => r?.division?.blocks?.map((res: any) => res?.tphs?.map((response: any) => `${r?.division?.name} - ${res?.code} (${response?.name})\n`))) || ''}</Typography>
              </Container>
            </TableCardRow> */}
          </TableCard>
        </div>
      )
        :
        <div>
          Kosong
        </div>
      }
    </div>
  )
}

export interface MyProfileProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  stringAvatar: any
  callback?: () => void
}

const MyProfileForm: React.FC<MyProfileProps> = props => {
  const statusNetwork = networkStatus()
  const router = useRouter()
  const [open, setOpenDialog] = props?.openCloseState
  const openCloseStateUpdatePass = useState(false)
  const [openDialogUpdatePass, setOpenDialogUpdatePass] = openCloseStateUpdatePass
  const openCloseStateUpdateEmail = useState(false)
  const [openDialogUpdateEmail, setOpenDialogUpdateEmail] = openCloseStateUpdateEmail
  // const currentUser = props?.db?.ePlantation?.employee?.employeeDetail?.data
  const currentUser = props?.db?.user?.currentUser?.data
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const [errors, setErrors] = useState(false)
  const createError = props?.db?.user?.uploadImageProfilStatus?.success as HTTPErrorType
  const editError = props?.db?.user?.uploadImageProfilStatus?.error as HTTPErrorType
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [fileBase64, setFileBase64] = useState<any>()
  const resizeFile = (file: File) =>
    new Promise((resolve) => {
      Resizer.imageFileResizer(
        file,
        100,
        100,
        "JPEG",
        30,
        0,
        (uri) => {
          resolve(uri);
        },
        "file"
      );
    });
  const formik = useFormik({
    initialValues: {
      file: null,
    },
    onSubmit: async (values) => {
      try {
        if (values?.file) {
          const resizeValues: any = {
            file: await resizeFile(values?.file)
          }
          if (resizeValues) {
            await props?.dispatch?.user?.profile?.uploadImageProfil(resizeValues).unwrap()
            if (props.callback) props.callback()
            handleCloseDialog()
            setSuccess(true)
            formik.resetForm()
            setOpenDialog(false)
          }
        }
      } catch (e) {
        setOpenDialog(false)
        setError(true)
      }
    }
  })
  function getBase64(file: any) {
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = function () {
        setFileBase64(reader.result)
      };
      reader.onerror = function (error) {
      };
    }
  }
  const handleCloseDialog = () => {
    setOpenDialog(false)
    props.dispatch.user.profile.clearStateUploadImageProfilRequest()
  }

  return (
    <div>
      <form
        id={`update-image-form`}
        aria-label={'form'}
        noValidate
        onSubmit={formik.handleSubmit}
      >
        <MainDialog
          openCloseState={props?.openCloseState}
          title={"Ubah Profile"}
          submitButtonLabel={"Simpan"}
          buttonRef={buttonRef}
          closeButtonProps={{
            onClick: () => {
              handleCloseDialog()
              formik.resetForm()
            },
          }}
          submitButtonProps={{
            disabled: formik.isSubmitting,
            startIcon: formik.isSubmitting ? <CircularProgress size={20} /> : <></>
          }}
        >
          <div>
            <div className="flex justify-center mb-4">
              <div style={{width: 110, height: 110, position: "relative", borderRadius: "50%", background: "#F0B10D4D"}}>
                {(currentUser?.imageProfile || fileBase64) ?
                  <Avatar sx={{width: 110, height: 110}} src={currentUser?.imageProfile || ''}>
                    <CardMedia component='img' src={`${fileBase64 ? fileBase64 : `data:image/*;base64, ` + currentUser?.imageProfile || ''}`} />
                  </Avatar> :
                  <div style={{height: "100%"}} className="flex justify-center items-center">
                    <Typography variant="h1" {...props?.stringAvatar(currentUser?.name || '')}></Typography>
                  </div>
                }
                <div style={{cursor: "pointer", background: "#24272B", height: 'fit-content', padding: 7, borderRadius: "50%", position: "absolute", bottom: 0, right: 0}}>
                  <label htmlFor="icon-button-file">
                    <input style={{display: "none"}} accept="image/*" id="icon-button-file" type="file" name="file" onChange={(event) => {
                      const files = event?.currentTarget?.files
                      if (event?.currentTarget?.files) {
                        if (files) {
                          const curFile = files[0]
                          if (curFile?.type.match("image/*") && (curFile.size < 1000000)) {
                            formik.setFieldValue("file", curFile);
                            getBase64(curFile)
                          } else {
                            setErrors(true)
                            setMessage("Ukuran file dan format data yang di upload salah")
                          }
                        }
                      }
                    }} />
                    <CameraAltOutlinedIcon sx={{color: "#FFFFFF"}} />
                  </label>
                </div>
              </div>
            </div>
            <div className="mb-6 mt-8" style={{cursor: "pointer"}} onClick={e => {
              setOpenDialog(false)
              setOpenDialogUpdatePass(true)
            }
            }>
              <div style={{float: "right", marginTop: "-2px"}}>
                <ArrowForwardIosOutlinedIcon sx={{fontSize: 16}} />
              </div>
              <Typography variant="h1" sx={{fontSize: 16}}>Ubah Kata Sandi</Typography>
            </div>
            {(!currentUser?.email || !currentUser?.isEmailConfirm) &&
              <div className="mb-6" style={{cursor: "pointer"}} onClick={e => {
                setOpenDialogUpdateEmail(true)
                setOpenDialog(false)
              }}>
                <div style={{float: "right", marginTop: "-2px"}}>
                  <ArrowForwardIosOutlinedIcon sx={{fontSize: 16}} />
                </div>
                <Typography variant="h1" sx={{fontSize: 16}}>{'Tambahkan Email'}</Typography>
              </div>
            }
          </div>
        </MainDialog>
        <button type={'submit'} ref={buttonRef} id="upload-image-profile" className={'hidden'}>Submit</button>
      </form>
      <MyProfileUpdatePass
        {...props}
        openCloseState={openCloseStateUpdatePass}
        callback={async () => {
          await props?.dispatch?.user?.profile?.getCurrentUser({})
        }}
      />
      <MyProfileUpdateEmail
        {...props}
        openCloseState={openCloseStateUpdateEmail}
        callback={async () => {
          await props?.dispatch?.user?.profile?.getCurrentUser({})
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={error}
          title={'Periksa internet atau server anda'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={error}
          title={createError?.message || editError?.message || 'Error'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={errors}
          title={'Periksa internet atau server anda'}
          variant={'error'}
          onClickOuterDialog={() => setErrors(false)}
        />
        :
        <ConfirmationDialog
          open={errors}
          title={message || 'Error'}
          variant={'error'}
          onClickOuterDialog={() => setErrors(false)}
        />
      }
      <ConfirmationDialog
        open={success}
        title={'Ubah Profile berhasil!'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            handleCloseDialog()
            setSuccess(false)
            if (props.callback) {
              props.callback()
              router.reload()
            }
          }
        }}
      />
    </div >
  )
}
export const MyProfileCard: React.FC<ComponentProps> = props => {
  const openCloseState = useState(false)
  const c = useStyles()
  const [openDialog, setOpenDialog] = openCloseState
  // const currentUser = props?.db?.ePlantation?.employee?.employeeDetail?.data
  const currentUser = props?.db?.user?.currentUser?.data
  function stringAvatar(name: string) {
    const containSpace = name.includes(' ')
    return {
      children: containSpace ? `${name.split(' ')[0][0]}${name.split(' ')[1][0]}` : `${name.split(' ')[0][0]}`,
    };
  }
  const handleCloseDialog = () => {
    setOpenDialog(false)
    props.dispatch.user.profile.clearStateUploadImageProfilRequest()
  }
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    // @ts-ignore
    content: () => componentRef.current,
  });


  return (
    <div style={{background: "#E5E5E5", borderRadius: 2, padding: 20}}>
      <Grid container>
        <Grid item xs={12} md={12}>
          <div className={'flex-col md:flex-row flex'}>
            <div className={'flex-grow'} />
            <Button
              onClick={handlePrint}
            >Cetak Data</Button>
            <Box mr={1} />
            <Button onClick={e => {
              setOpenDialog(true)
            }}>Ubah Profile</Button>
            <Box mr={1} />
            <Button onClick={async () => {
              await props?.dispatch.user.auth.logOut({})
              await props.router.push(routes.home)
            }}>Keluar</Button>
          </div>
        </Grid>
        <Grid item xs={12} md={4} className={c.customBorderRight}>
          <div className="text-center py-14">
            <div className="flex justify-center mb-4">
              <Avatar {...stringAvatar(currentUser?.name || '')} sx={{width: 70, height: 70}} src={currentUser?.imageProfile || ''}>
                <CardMedia component='img' src={`data:image/*;base64, ${currentUser?.imageProfile || ''}`} />
              </Avatar>
            </div>
            <div>
              <Typography variant="h2">{currentUser?.name}</Typography>
            </div>
            <div>
              <Typography variant="h2" sx={{color: "#515151", mt: 1, fontWeight: 'normal'}}>{currentUser?.role?.name}</Typography>
            </div>
          </div>
        </Grid>
        <Grid item xs={12} md={4}>
          <Container sx={{height: "100%", alignContent: "center"}}>
            <div className="my-6">
              <Typography variant="h1" sx={{fontSize: 14}}>NIP</Typography>
              <Typography variant="h6" sx={{fontSize: 14}}>{currentUser?.nip}</Typography>
            </div>
            <div className="mb-6">
              <Typography variant="h1" sx={{fontSize: 14}}>Alamat</Typography>
              <Typography variant="h6" sx={{fontSize: 14}}>{currentUser?.address}</Typography>
            </div>
            <div className="mb-6">
              <Typography variant="h1" sx={{fontSize: 14}}>No. Telepon</Typography>
              <Typography variant="h6" sx={{fontSize: 14}}>{currentUser?.phoneNumber}</Typography>
            </div>
          </Container>
        </Grid>
        <Grid item xs={12} md={4}>
          <Container sx={{height: "100%", alignContent: "center"}}>
            <div className="my-6">
              <Typography variant="h1" sx={{fontSize: 14}}>Jenis Kelamin</Typography>
              <Typography variant="h6" sx={{fontSize: 14}}>{(currentUser?.gender === 'L' ? 'Laki-laki' : 'Perempuan')}</Typography>
            </div>
            <div className="mb-6">
              <Typography variant="h1" sx={{fontSize: 14}}>Jenis Karyawan</Typography>
              <Typography variant="h6" sx={{fontSize: 14}}>{currentUser?.typeEmployee?.name || '-'}</Typography>
            </div>
            <div className="mb-6">
              <Typography variant="h1" sx={{fontSize: 14}}>Kata Sandi</Typography>
              <Typography sx={{display: 'flex', flexDirection: 'column'}} style={{width: 'fit-content'}}>{currentUser?.passwordGenerate || '-'}</Typography>
            </div>
            <div className="mb-6">
              <Typography variant="h1" sx={{fontSize: 14}}>Email</Typography>
              <BootstrapTooltip title={currentUser?.isEmailConfirm ? "Email sudah di verifikasi" : "Email belum di verifikasi" || ''} placement="right-start" arrow>
                <Typography sx={{display: 'flex', flexDirection: 'column'}} style={{width: 'fit-content'}}>{currentUser?.email}</Typography>
              </BootstrapTooltip>
            </div>
          </Container>
        </Grid>
      </Grid>
      <MyProfileForm
        {...props}
        stringAvatar={stringAvatar}
        openCloseState={openCloseState}
        callback={async () => {
          await props?.dispatch?.user?.profile?.getCurrentUser({})
        }}
      />
      <div style={{display: "none"}}>
        <PrintScreen ref={componentRef} {...props} />
      </div>
    </div >
  )
}
const MyProfileScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<EmployeeType, Partial<EmployeePagingParams>>>({refreshKey: 0})
  const currentUser = props?.db?.user?.currentUser?.data

  /**
   * Perform clean up after using context
   */
  useEffect(() => {
    // props.dispatch.ePlantation.employee.getEmployeePaging({ page: 0, limit: 100 })
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  useEffect(() => {
    if (currentUser?.id) {
      props.dispatch.ePlantation.employee.getEmployeeDetail({userId: currentUser?.id})?.unwrap()
    }
  }, [currentUser?.id])

  return (
    <Container maxWidth={false} className="mb-16">
      <EmployeeTableContext.Provider value={{state, updateContext}}>
        <MyProfileCard {...props} />
        <MyProfileApprove {...props} />
        <MyProfileWorkerSpace {...props} />
        {/* <EmployeesToolbar {...props} />
        <EmployeesTable {...props} /> */}
      </EmployeeTableContext.Provider>
    </Container>
  )
}

export default MyProfileScreen