import Link from '@components/link'
import AppBar, {AppBarProps} from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import Popover from '@mui/material/Popover'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import routes from '@presentation/Routes'
import {NextComponentType} from 'next'
import App from 'next/app'
import router, {useRouter} from 'next/router'
import React from 'react'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import PersonIcon from '@mui/icons-material/Person';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Breadcrumbs from '@mui/material/Breadcrumbs'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import events from '@domain/redux/events'
import {MyStore} from '@domain/redux/store'
import {CardMedia} from '@mui/material'
import Cookies from 'js-cookie'

interface MyBreadcrumbsProps {
  data: AppbarBreadcrumb[]
}
const MyBreadcrumbs: React.FC<MyBreadcrumbsProps> = props => {
  const data = props.data
  return (
    <Breadcrumbs
      separator={<NavigateNextIcon />}
      aria-label="breadcrumb"
    >
      {data.map((item, index) => {
        if (index + 1 === data.length) {
          return (
            <Link key={item.key} title={item.name} className={'no-underline'}>{item.name}</Link>
          )
        }
        return (
          <Link key={item.key} title={item.name} className={'no-underline'} href={item.href} color={'#9C9C9C'}>{item.name}</Link>
        )
      })}
    </Breadcrumbs>
  )
}

const PopMenu: React.FC = props => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const router = useRouter()

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  return (
    <div>
      <IconButton size={'small'} aria-describedby={id} onClick={handleClick}>
        <KeyboardArrowDownIcon />
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuList>
          <MenuItem
            onClick={() => {
              router?.push(routes?.myProfile)
            }}>
            <ListItemIcon>
              <PersonIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Profile</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={async () => {
              try {
                await events.user.auth.logOut({})
                await router.push(routes.home)
              } catch (e) { }
            }}
          >
            <ListItemIcon>
              <ExitToAppIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Keluar</ListItemText>
          </MenuItem>
        </MenuList>
      </Popover>
    </div>
  )
}

export type AppbarBreadcrumb = {
  key: string,
  name: string,
  href: string,
}
export interface AppbarWrapperProps {
  breadcrumbs?: AppbarBreadcrumb[]
  breadcrumbsPromise?: Promise<AppbarBreadcrumb[]>
  title?: string
  isDashboard?: boolean
  position?: Pick<AppBarProps, 'position'>['position']
  color?: Pick<AppBarProps, 'color'>['color']
}
const withAppbar = (Component: NextComponentType | App | any) => {
  const displayName = `withAppbar(${Component.name || 'Component'})`
  const hasInitialProps = 'getInitialProps' in Component

  return (props: AppbarWrapperProps) => {
    const title = props.title
    const breadcrumbs = props.breadcrumbs || []
    const breadcrumbsPromise = props.breadcrumbsPromise
    const position = props.position || 'static'
    const color = props.color || 'default'

    class AppbarWrapper extends React.Component<any, any> {
      static displayName = displayName
      static getInitialProps = hasInitialProps ? Component.getInitialProps : undefined

      state = {
        breadcrumbs: [],
        user: null,
        userDetail: null
      }

      constructor(props: any, context: any) {
        super(props, context)
      }

      async componentDidMount() {
        const bp = this.props.breadcrumbsPromise || breadcrumbsPromise
        if (bp) {
          const b = await bp
          this.setState((state: any) => ({
            breadcrumbs: b,
          }), () => {
          })
        } else {
          this.setState({
            breadcrumbs: breadcrumbs,
          }, () => {
          })
        }
        // if (Cookies.get('idToken') === null) {
        const res = await events?.user?.profile?.getCurrentUser({})
        const users = res?.payload?.data?.response
        // const response = await events?.ePlantation?.employee?.getEmployeeDetail({userId: users?.id})
        // const userDetailRes = response?.payload?.data?.response
        // this.setState({...this.state, user: users, userDetail: userDetailRes})
        this.setState({...this.state, user: users, userDetail: users})
        // }
      }

      async componentDidUpdate(prevProps: any, prevState: any) {
        // if (this?.state?.user !== null) {
        // @ts-ignore
        if (this?.state?.user?.imageProfile !== prevState?.user?.imageProfile) {
          const res = await events?.user?.profile?.getCurrentUser({})
          const users = res?.payload?.data?.response
          // const response = await events?.ePlantation?.employee?.getEmployeeDetail({userId: users?.id})
          // const userDetailRes = response?.payload?.data?.response
          // this.setState({...this.state, user: users, userDetail: userDetailRes})
          this.setState({...this.state, user: users, userDetail: users})
        }
        // }
      }


      render() {
        // @ts-ignore
        const imageProfile = this?.state?.userDetail?.imageProfile || null
        return (
          <Box className={'flex-grow w-full'}>
            <AppBar position={position} elevation={0} color={color}>
              <Toolbar>
                <Box className={'hidden md:flex flex-grow'}>
                  {
                    title && props?.isDashboard ? (
                      <div className='flex-col flex gap-2 mt-4'>
                        <Typography variant={'h1'} component={'h1'}>{title}</Typography>
                        <MyBreadcrumbs data={this.props.breadcrumbs || this.props?.data || this.state?.breadcrumbs} />
                      </div>
                    ) :

                      title ?
                        <Typography variant={'h1'} component={'h1'}>{title}</Typography> : <MyBreadcrumbs data={this.props.breadcrumbs || this.props?.data || this.state?.breadcrumbs} />
                  }


                </Box>
                <Box className={'flex md:hidden flex-grow'} />
                <Box className={'flex'}>
                  {/* <IconButton size="large" color="inherit">
                    <Badge badgeContent={4} color={'error'}>
                      <NotificationsNoneOutlinedIcon />
                    </Badge>
                  </IconButton>
                  <IconButton size="large" color="inherit">
                    <HelpOutlineIcon />
                  </IconButton> */}
                  {/* <Box className={"flex items-center pr-0 md:pr-16"}> */}
                  <Box className={"flex items-center"}>
                    <IconButton size={"small"} disableTouchRipple onClick={() => {
                      router?.push(routes?.myProfile)
                    }}>
                      <Avatar>
                        {imageProfile ?
                          <CardMedia component='img' src={`data:image/*;base64, ${imageProfile || ''}`} />
                          : <PersonIcon />
                        }
                      </Avatar>
                    </IconButton>
                    <PopMenu />
                  </Box>
                </Box>
              </Toolbar>
            </AppBar>
            <div id={'ArvisWrapper-Appbar'}>
              <Component {...this.props} />
            </div>
          </Box>
        )
      }
    }
    return AppbarWrapper
  }
}

export default withAppbar