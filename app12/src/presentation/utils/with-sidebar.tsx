/* eslint-disable react-hooks/rules-of-hooks */
import {
  BlockIcon,
  ClipBoardIcon,
  EmployeeIcon,
  PaymentIcon,
  RawMaterialIcon,
  RoleIcon,
  SubActivityIcon,
  ToolsAndEquipmentIcon,
  TphIcon,
  AKPIcon,
  TaxationIcon,
  CencusesIcon,
  OrganizationIcon,
  RKTIcon,
  RKBIcon,
  RKHIcon,
  BKMIcon,
  PMBIcon,
  PMAIcon,
  AttendanceIcon,
  TonnageIconSVG,
  SPBIconSVG,
  ReportIcon,
  BJRPerBlokIcon,
  PotonnganKaryawanIcon,
  UpahKaryawanIcon,
  CropBookIcon,
  RRPIcon,
  BeritaAcaraIcon,
  MyRequestIcon,
  MyRequestSubIcon,
  RequestListSubIcon,
  WManegementIcon,
  FertilizationIcon,
  BudgetingIcon,
  ChapelIcon,
  PaymentReportIcon,
  BKMTractionIcon
} from '@components/icons'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import BuildIcon from '@mui/icons-material/Build'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import SupportIcon from '@mui/icons-material/Support';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import MuiDrawer from '@mui/material/Drawer'
import IconButton, { IconButtonProps } from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import { CSSObject, styled, Theme } from '@mui/material/styles'
import routes from '@presentation/Routes'
import DivisionIconSvg from '@root/public/images/icons/fluent_group-20-regular.svg'
import { NextComponentType } from 'next'
import App from 'next/app'
import Image from 'next/image'
import { NextRouter, useRouter, withRouter } from 'next/router'
import * as React from 'react'
import { useEffect } from 'react'
import StorageIcon from '@mui/icons-material/Storage';
import { MyStore } from '@domain/redux/store'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'
import * as lodash from "lodash"
import events from '@domain/redux/events'
import * as Config from "Config"
import Cookies from 'js-cookie'
import SidebarSearch from '@components/sidebar-search'

const drawerWidth = 320
// @ts-ignore
const SIDEBAR = Config.ENV === Config.stg ?
  [
    {
      key: 'dashboard',
      name: 'Dashboard',
      icon: <DashboardOutlinedIcon />,
      path: routes.dashboard,
      menus: []
    },
    {
      key: 'master',
      name: 'Master Data',
      icon: <StorageIcon />,
      path: routes.master,
      menus: [
        {
          key: 'organizations',
          name: 'Organisasi',
          icon: <OrganizationIcon />,
          path: routes.organizations
        },
        {
          key: 'divisions',
          name: 'Divisi',
          icon: <DivisionIconSvg />,
          path: routes.divisions
        },
        {
          key: 'blocks',
          name: 'Blok',
          icon: <BlockIcon />,
          path: routes.blocks
        },
        {
          key: 'tph',
          name: 'TPH',
          icon: <TphIcon />,
          path: routes.tph
        },
        {
          key: 'roles',
          name: 'Peran',
          icon: <RoleIcon />,
          path: routes.roles
        },
        {
          key: 'employees',
          name: 'Karyawan',
          icon: <EmployeeIcon />,
          path: routes.employees
        },
        {
          key: 'raw-materials',
          name: 'Material',
          icon: <RawMaterialIcon />,
          path: routes.rawMaterials
        },
        {
          key: 'tools-and-equipment',
          name: 'Alat dan Perlengkapan',
          icon: <ToolsAndEquipmentIcon />,
          path: routes.toolsAndEquipment
        },
        {
          key: 'sub-activities',
          name: 'Sub Aktivitas',
          icon: <SubActivityIcon />,
          path: routes.subActivities
        },
        {
          key: 'base-and-norm',
          name: 'Basis',
          icon: <PaymentIcon />,
          path: routes.baseAndNorm
        }
        // Hide 
        // {
        //   key: 'costs',
        //   name: 'Biaya',
        //   icon: <PaymentIcon />,
        //   path: routes.costs
        // },
      ]
    },
    {
      key: 'schedule',
      name: 'Rencana',
      icon: <CalendarTodayIcon />,
      path: routes.schedule,
      menus: [
        {
          key: 'akp',
          name: 'AKP',
          icon: <AKPIcon />,
          path: routes.akp
        },
        {
          key: 'taxations',
          name: 'Taksasi',
          icon: <TaxationIcon />,
          path: routes.taxations
        },
        {
          key: 'censuses',
          name: 'Sensus',
          icon: <CencusesIcon />,
          path: routes.censuses
        },
        {
          key: 'rkt',
          name: 'RKT',
          icon: <RKTIcon />,
          path: routes.rkt
        },
        {
          key: 'rkb',
          name: 'RKB',
          icon: <RKBIcon />,
          path: routes.rkb
        },
        {
          key: 'rkh',
          name: 'RKH',
          icon: <RKHIcon />,
          path: routes.rkh
        }
      ]
    },
    {
      key: 'traction',
      name: 'Traksi',
      icon: <SupportIcon />,
      path: routes.traction,
      menus: [
        {
          key: 'bkm-traction',
          name: 'BKM Traksi',
          icon: <BKMTractionIcon />,
          path: routes.bkmTraction
        },
        {
          key: 'maintenance',
          name: 'Maintenance',
          icon: <RKTIcon />,
          path: routes.maintenance,
        }
      ]
    },
    {
      key: 'attendance',
      name: 'Absensi',
      icon: <AttendanceIcon />,
      path: routes.attendance,
      menus: [
        {
          key: 'employee-attendance',
          name: 'Absensi',
          icon: <AttendanceIcon />,
          path: routes.employeeAttendance
        },
      ]
    },
    {
      key: 'harvest',
      name: 'Panen',
      icon: <AccessTimeIcon />,
      path: routes.harvest,
      menus: [
        {
          key: 'bkm',
          name: 'BKM',
          icon: <BKMIcon />,
          path: routes.bkm
        },
        {
          key: 'pma',
          name: 'PMA',
          icon: <PMAIcon />,
          path: routes.pma
        },
        {
          key: 'bpbks',
          name: 'BPBKS',
          icon: <PMAIcon />,
          path: routes.bpbks
        },
        {
          key: 'spb',
          name: 'Surat Pengantar Buah',
          icon: <SPBIconSVG />,
          path: routes.spb
        },
        {
          key: 'garden-tonnage',
          name: 'Tonase Kebun',
          icon: <TonnageIconSVG />,
          path: routes.gardenTonnage
        },
        {
          key: 'pks-tonnage',
          name: 'Tonase PKS',
          icon: <TonnageIconSVG />,
          path: routes.PKSTonnage
        },
        {
          key: 'monitoring-tph',
          name: 'Monitoring TPH',
          icon: <TphIcon />,
          path: routes.monitoringTph
        },
        {
          key: 'spb-local',
          name: 'SPB Local',
          icon: <SPBIconSVG />,
          path: routes.spbLocal
        },
      ]
    },
    // {
    //   key: 'take-care',
    //   name: 'Rawat',
    //   icon: <BuildIcon />,
    //   path: routes.takeCare,
    //   menus: [
    //     {
    //       key: 'bkm-takecare',
    //       name: 'BKM Rawat',
    //       icon: <BKMIcon />,
    //       path: routes.bkmRawat
    //     },
    //     // {
    //     //   key: 'fertilization',
    //     //   name: 'Realisasi Pemupukan',
    //     //   icon: <FertilizationIcon />,
    //     //   path: routes.fertilization
    //     // }
    //   ]
    // },
    {
      key: 'report',
      name: 'Laporan',
      icon: <ClipBoardIcon />,
      path: routes.report,
      menus: [
        {
          key: 'akp-report',
          name: 'AKP',
          icon: <ReportIcon />,
          path: routes.akpReport
        },
        // {
        //   key: 'akp-plan',
        //   name: 'AKP Rencana',
        //   icon: <ReportIcon />,
        //   path: routes.akpPlan
        // },
        // {
        //   key: 'akp-realization',
        //   name: 'AKP Realisasi',
        //   icon: <ReportIcon />,
        //   path: routes.akpRealization
        // },
        {
          key: 'yield',
          name: 'Yield',
          icon: <TonnageIconSVG />,
          path: routes.yieldReport
        },
        {
          key: 'r-pmb',
          name: 'R-PMB',
          icon: <PMAIcon />,
          path: routes.rPmb
        },
        {
          key: 'rkb-takecare',
          name: 'RKB Rawat',
          icon: <RKBIcon />,
          path: routes.rkbTakecareReport
        },
        {
          key: 'rkb-harvest',
          name: 'RKB Panen',
          icon: <RKBIcon />,
          path: routes.rkbHarvestReport
        },
        {
          key: 'bjr',
          name: 'BJR per Blok',
          icon: <BJRPerBlokIcon />,
          path: routes.bjr
        },
        // {
        //   key: 'wage-deduction',
        //   name: 'Potongan Karyawan',
        //   icon: <PotonnganKaryawanIcon />,
        //   path: routes.wageDeduction
        // },
        {
          key: 'wage',
          name: 'Upah Karyawan',
          icon: <UpahKaryawanIcon />,
          path: routes.wage
        },
        {
          key: 'rrp',
          name: 'RRP',
          icon: <RRPIcon />,
          path: routes.rrp
        },
        // {
        //   key: 'cropbook',
        //   name: 'CropBook',
        //   icon: <CropBookIcon />,
        //   path: routes.cropbook
        // },
        {
          key: 'r-pma',
          name: 'R-PMA',
          icon: <PMAIcon />,
          path: routes.rPma
        },
        {
          key: 'r-garden-tonnage',
          name: 'Tonase Kebun',
          icon: <TonnageIconSVG />,
          path: routes.rGardenTonnage
        },
        {
          key: 'r-pks-tonnage',
          name: 'Tonase PKS',
          icon: <TonnageIconSVG />,
          path: routes.rPksTonnage
        },
        // {
        //   key: 'r-bpk',
        //   name: 'Buku Prestasi Kerja',
        //   icon: <DescriptionOutlinedIcon sx={{ color: "white" }} />,
        //   path: routes.rBpk
        // },
        // {
        //   key: 'r-bmp',
        //   name: 'Monitoring Pemupukan',
        //   icon: <FertilizationIcon />,
        //   path: routes.rBmp
        // },
        {
          key: 'r-budgeting-plan',
          name: 'Budget',
          icon: <BudgetingIcon />,
          path: routes.rBudgetingPlan
        },
        {
          key: 'r-budgeting-realization',
          name: 'Realisasi Budget',
          icon: <BudgetingIcon />,
          path: routes.rBudgetingRealization
        },
        {
          key: 'r-budgeting-vs-realization',
          name: 'Budget Vs Realisasi',
          icon: <BudgetingIcon />,
          path: routes.rBudgetingVsRealization
        },
        // {
        //   key: 'r-capel',
        //   name: 'Kapel dan Pusingan',
        //   icon: <ChapelIcon />,
        //   path: routes.rCapel
        // },
        {
          key: 'r-cost-harvest-per-kg',
          name: 'Biaya Kebun',
          icon: <PaymentIcon />,
          path: routes.rCostHarvestPerKg
        },
        {
          key: 'r-cost-rawat',
          name: 'Biaya Rawat',
          icon: <PaymentIcon />,
          path: routes.rCostRawat
        },
        {
          key: 'r-total-production',
          name: 'Total Produksi',
          icon: <AKPIcon />,
          path: routes.rTotalProduction
        }
      ]
    },
    {
      key: 'news',
      name: 'Berita Acara',
      icon: <BeritaAcaraIcon />,
      path: routes.news,
      menus: [
        {
          key: 'official-report',
          name: 'Berita Acara',
          icon: <BeritaAcaraIcon />,
          path: routes.officalReport
        },
      ]
    },
    {
      key: 'request',
      name: 'Gudang',
      icon: <MyRequestIcon />,
      path: routes.request,
      menus: [
        {
          key: 'my-request',
          name: 'Permintaan Gudang',
          icon: <MyRequestSubIcon />,
          path: routes.myRequest
        },
        {
          key: 'list-request',
          name: 'Daftar Permintaan Gudang',
          icon: <RequestListSubIcon />,
          path: routes.requestList
        },
        {
          key: 'warehouse-management',
          name: 'Manajemen Gudang',
          icon: <WManegementIcon style={{ marginLeft: "-5px", width: "80%" }} />,
          path: routes.warehouseManagement
        },
      ]
    },
    // {
    //   key: 'Tasks',
    //   name: 'Tasks',
    //   icon: <DescriptionOutlinedIcon />,
    //   path: routes.tasks,
    //   menus: []
    // },
  ]
  :
  [
    {
      key: 'dashboard',
      name: 'Dashboard',
      icon: <DashboardOutlinedIcon />,
      path: routes.dashboard,
      menus: []
    },
    {
      key: 'master',
      name: 'Master Data',
      icon: <StorageIcon />,
      path: routes.master,
      menus: [
        {
          key: 'organizations',
          name: 'Organisasi',
          icon: <OrganizationIcon />,
          path: routes.organizations
        },
        {
          key: 'divisions',
          name: 'Divisi',
          icon: <DivisionIconSvg />,
          path: routes.divisions
        },
        {
          key: 'blocks',
          name: 'Blok',
          icon: <BlockIcon />,
          path: routes.blocks
        },
        {
          key: 'tph',
          name: 'TPH',
          icon: <TphIcon />,
          path: routes.tph
        },
        {
          key: 'roles',
          name: 'Peran',
          icon: <RoleIcon />,
          path: routes.roles
        },
        {
          key: 'employees',
          name: 'Karyawan',
          icon: <EmployeeIcon />,
          path: routes.employees
        },
        {
          key: 'raw-materials',
          name: 'Material',
          icon: <RawMaterialIcon />,
          path: routes.rawMaterials
        },
        {
          key: 'tools-and-equipment',
          name: 'Alat dan Perlengkapan',
          icon: <ToolsAndEquipmentIcon />,
          path: routes.toolsAndEquipment
        },
        {
          key: 'sub-activities',
          name: 'Sub Aktivitas',
          icon: <SubActivityIcon />,
          path: routes.subActivities
        },
        {
          key: 'base-and-norm',
          name: 'Basis',
          icon: <PaymentIcon />,
          path: routes.baseAndNorm
        }
        // Hide 
        // {
        //   key: 'costs',
        //   name: 'Biaya',
        //   icon: <PaymentIcon />,
        //   path: routes.costs
        // },
      ]
    },
    {
      key: 'schedule',
      name: 'Rencana',
      icon: <CalendarTodayIcon />,
      path: routes.schedule,
      menus: [
        {
          key: 'akp',
          name: 'AKP',
          icon: <AKPIcon />,
          path: routes.akp
        },
        {
          key: 'taxations',
          name: 'Taksasi',
          icon: <TaxationIcon />,
          path: routes.taxations
        },
        {
          key: 'censuses',
          name: 'Sensus',
          icon: <CencusesIcon />,
          path: routes.censuses
        },
        {
          key: 'rkt',
          name: 'RKT',
          icon: <RKTIcon />,
          path: routes.rkt
        },
        {
          key: 'rkb',
          name: 'RKB',
          icon: <RKBIcon />,
          path: routes.rkb
        },
        {
          key: 'rkh',
          name: 'RKH',
          icon: <RKHIcon />,
          path: routes.rkh
        }
      ]
    },
    // {
    //   key: 'traction',
    //   name: 'Traksi',
    //   icon: <SupportIcon />,
    //   path: routes.traction,
    //   menus: [
    //     {
    //       key: 'bkm-traction',
    //       name: 'BKM Traksi',
    //       icon: <BKMTractionIcon />,
    //       path: routes.bkmTraction
    //     },
    //     {
    //       key: 'maintenance',
    //       name: 'Maintenance',
    //       icon: <RKTIcon />,
    //       path: routes.maintenance,
    //     }
    //   ]
    // },
    {
      key: 'attendance',
      name: 'Absensi',
      icon: <AttendanceIcon />,
      path: routes.attendance,
      menus: [
        {
          key: 'employee-attendance',
          name: 'Absensi',
          icon: <AttendanceIcon />,
          path: routes.employeeAttendance
        },
      ]
    },
    {
      key: 'harvest',
      name: 'Panen',
      icon: <AccessTimeIcon />,
      path: routes.harvest,
      menus: [
        {
          key: 'bkm',
          name: 'BKM',
          icon: <BKMIcon />,
          path: routes.bkm
        },
        {
          key: 'pma',
          name: 'PMA',
          icon: <PMAIcon />,
          path: routes.pma
        },
        {
          key: 'bpbks',
          name: 'BPBKS',
          icon: <PMAIcon />,
          path: routes.bpbks
        },
        {
          key: 'spb',
          name: 'Surat Pengantar Buah',
          icon: <SPBIconSVG />,
          path: routes.spb
        },
        {
          key: 'garden-tonnage',
          name: 'Tonase Kebun',
          icon: <TonnageIconSVG />,
          path: routes.gardenTonnage
        },
        {
          key: 'pks-tonnage',
          name: 'Tonase PKS',
          icon: <TonnageIconSVG />,
          path: routes.PKSTonnage
        },
        {
          key: 'monitoring-tph',
          name: 'Monitoring TPH',
          icon: <TphIcon />,
          path: routes.monitoringTph
        },
        {
          key: 'spb-local',
          name: 'SPB Local',
          icon: <SPBIconSVG />,
          path: routes.spbLocal
        },
      ]
    },
    {
      key: 'take-care',
      name: 'Rawat',
      icon: <BuildIcon />,
      path: routes.takeCare,
      menus: [
        {
          key: 'bkm-takecare',
          name: 'BKM Rawat',
          icon: <BKMIcon />,
          path: routes.bkmRawat
        },
      //   {
      //     key: 'fertilization',
      //     name: 'Realisasi Pemupukan',
      //     icon: <FertilizationIcon style={{ fontSize: "20px" }} />,
      //     path: routes.fertilization
      //   }
       ]
    },
    {
      key: 'report',
      name: 'Laporan',
      icon: <ClipBoardIcon />,
      path: routes.report,
      menus: [
        {
          key: 'akp-report',
          name: 'AKP',
          icon: <ReportIcon />,
          path: routes.akpReport
        },
        // {
        //   key: 'akp-plan',
        //   name: 'AKP Rencana',
        //   icon: <ReportIcon />,
        //   path: routes.akpPlan
        // },
        // {
        //   key: 'akp-realization',
        //   name: 'AKP Realisasi',
        //   icon: <ReportIcon />,
        //   path: routes.akpRealization
        // },
        {
          key: 'yield',
          name: 'Yield',
          icon: <TonnageIconSVG />,
          path: routes.yieldReport
        },
        {
          key: 'r-pmb',
          name: 'R-PMB',
          icon: <PMAIcon />,
          path: routes.rPmb
        },
        {
          key: 'rkb-takecare',
          name: 'RKB Rawat',
          icon: <RKBIcon />,
          path: routes.rkbTakecareReport
        },
        {
          key: 'rkb-harvest',
          name: 'RKB Panen',
          icon: <RKBIcon />,
          path: routes.rkbHarvestReport
        },
        {
          key: 'bjr',
          name: 'BJR per Blok',
          icon: <BJRPerBlokIcon />,
          path: routes.bjr
        },
        // {
        //   key: 'wage-deduction',
        //   name: 'Potongan Karyawan',
        //   icon: <PotonnganKaryawanIcon />,
        //   path: routes.wageDeduction
        // },
        // {
        //   key: 'wage',
        //   name: 'Upah Karyawan',
        //   icon: <UpahKaryawanIcon />,
        //   path: routes.wage
        // },
        {
          key: 'rrp',
          name: 'RRP',
          icon: <RRPIcon />,
          path: routes.rrp
        },
        // {
        //   key: 'cropbook',
        //   name: 'CropBook',
        //   icon: <CropBookIcon />,
        //   path: routes.cropbook
        // },
        {
          key: 'r-pma',
          name: 'R-PMA',
          icon: <PMAIcon />,
          path: routes.rPma
        },
        {
          key: 'r-garden-tonnage',
          name: 'Tonase Kebun',
          icon: <TonnageIconSVG />,
          path: routes.rGardenTonnage
        },
        {
          key: 'r-pks-tonnage',
          name: 'Tonase PKS',
          icon: <TonnageIconSVG />,
          path: routes.rPksTonnage
        },
        {
          key: 'r-bpk',
          name: 'Buku Prestasi Kerja',
          icon: <DescriptionOutlinedIcon sx={{ color: "white" }} />,
          path: routes.rBpk
        },
        // {
        //   key: 'r-bmp',
        //   name: 'Monitoring Pemupukan',
        //   icon: <FertilizationIcon />,
        //   path: routes.rBmp
        // },
        {
          key: 'r-budgeting-plan',
          name: 'Budget',
          icon: <BudgetingIcon />,
          path: routes.rBudgetingPlan
        },
        {
          key: 'r-budgeting-realization',
          name: 'Realisasi Budget',
          icon: <BudgetingIcon />,
          path: routes.rBudgetingRealization
        },
        {
          key: 'r-budgeting-vs-realization',
          name: 'Budget Vs Realisasi',
          icon: <BudgetingIcon />,
          path: routes.rBudgetingVsRealization
        },
        // {
        //   key: 'r-capel',
        //   name: 'Kapel dan Pusingan',
        //   icon: <ChapelIcon />,
        //   path: routes.rCapel
        // },
        {
          key: 'r-cost-harvest-per-kg',
          name: 'Biaya Kebun',
          icon: <PaymentIcon />,
          path: routes.rCostHarvestPerKg
        },
        {
          key: 'r-cost-rawat',
          name: 'Biaya Rawat',
          icon: <PaymentIcon />,
          path: routes.rCostRawat
        },
        {
          key: 'r-total-production',
          name: 'Total Produksi',
          icon: <AKPIcon />,
          path: routes.rTotalProduction
        }
        // AKPIcon
      ]
    },
    {
      key: 'news',
      name: 'Berita Acara',
      icon: <BeritaAcaraIcon />,
      path: routes.news,
      menus: [
        {
          key: 'official-report',
          name: 'Berita Acara',
          icon: <BeritaAcaraIcon />,
          path: routes.officalReport
        },
      ]
    },
    {
      key: 'approval',
      name: 'Persetujuan',
      icon: <CheckCircleOutlineIcon />,
      path: routes.approval,
      menus: [
        {
          key: 'rkt-approval',
          name: 'Persetujuan RKT',
          icon: <RKTIcon />,
          path: routes.rktApproval
        }
      ]
    },
    // {
    //   key: 'request',
    //   name: 'Gudang',
    //   icon: <MyRequestIcon />,
    //   path: routes.request,
    //   menus: [
    //     {
    //       key: 'my-request',
    //       name: 'Permintaan Gudang',
    //       icon: <MyRequestSubIcon />,
    //       path: routes.myRequest
    //     },
    //     {
    //       key: 'list-request',
    //       name: 'Daftar Permintaan Gudang',
    //       icon: <RequestListSubIcon />,
    //       path: routes.requestList
    //     },
    //     {
    //       key: 'warehouse-management',
    //       name: 'Manajemen Gudang',
    //       icon: <WManegementIcon style={{ marginLeft: "-5px", width: "80%" }} />,
    //       path: routes.warehouseManagement
    //     },
    //   ]
    // },

  ]


const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth, transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp, duration: theme.transitions.duration.enteringScreen
  }), overflowX: 'hidden'
})

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp, duration: theme.transitions.duration.leavingScreen
  }), overflowX: 'hidden', width: `calc(${theme.spacing(9)} + 1px)`
})

interface IconMenuProps extends Omit<IconButtonProps, 'sx' | 'size' | 'className'> {
  active?: boolean
}

const IconMenu: React.FC<IconMenuProps> = ({ active, children, ...props }) => {
  return (<ListItem>
    <IconButton
      size={'large'}
      sx={{
        ...(active ? { backgroundColor: '#F0B10D' } : {}),
        color: '#fff',
        borderRadius: '15px',
        '&:hover': {
          backgroundColor: active ? '#F0B10D' : '#3a3a3a',
          transition: '0.5s',
        },
        '& .MuiSvgIcon-root': {
          display: 'inline-block',
          width: '1em',
          height: '1em',
          flexShrink: 0,
        },
      }}
      {...props}
    >
      {children}
    </IconButton>
  </ListItem>)
}

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(({
  theme, open
}) => ({
  width: drawerWidth, flexShrink: 0, whiteSpace: 'nowrap', boxSizing: 'border-box', ...(open && {
    ...openedMixin(theme), '& .MuiDrawer-paper': openedMixin(theme)
  }), ...(!open && {
    ...closedMixin(theme), '& .MuiDrawer-paper': closedMixin(theme)
  })
}))

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: theme.spacing(0, 2), // necessary for content to be below app bar
  ...theme.mixins.toolbar
}))

interface SecondaryDrawerProps {
  openCloseState: [boolean, (prevState: boolean) => void]
  menuClicked: string
  sideBarMenu: any
}

const SecondaryDrawer: React.FC<SecondaryDrawerProps> = props => {
  const [open, setOpen] = props.openCloseState
  const router = useRouter()
  const route = router.route
  const menuClick = props.menuClicked
  const [_, level1, level2, level3] = route.split('/')
  const menu = props?.sideBarMenu.find((s: any) => s.key === ((menuClick === '') ? level2 : props?.menuClicked))

  const handleSearchMenuClick = (selectedMenu: any) => {
    setOpen(false)
  }

  return (<Drawer
    variant="permanent"
    open={open}
    PaperProps={{
      className: 'Arvis-drawer', sx: {
        backgroundColor: '#3A3A3A',
      }
    }}
  >
    <DrawerHeader
      sx={{
        justifyContent: 'flex-start', paddingLeft: 13
      }}
    >
      <Box className={'py-8'}>
        <Typography variant={'h2'} color={'#f6f6f6'}>{menu?.name || 'Not Found'}</Typography>
      </Box>
    </DrawerHeader>
    
    {/* Search Box */}
    <Box sx={{ pr: 2, mb: 2, mt: 1, ml: 11 }}>
      <SidebarSearch 
        sideBarMenu={props.sideBarMenu} 
        onMenuClick={handleSearchMenuClick}
      />
    </Box>
    
    <List sx={{ paddingLeft: 9, marginTop: 0 }}>
      {(menu?.menus || []).map((subMenu: any) => {
        return (<ListItemButton
          key={subMenu.key}
          sx={{
            ...(level3 === subMenu.key ? { backgroundColor: '#575654' } : {}), paddingLeft: 4
          }}
          className={'py-4 mb-2'}
          onClick={async () => {
            if (subMenu.path !== route) {
              await router.push(subMenu.path)
            }
          }}
        >
          <ListItemIcon sx={{ minWidth: 40 }}>
            {subMenu.icon}
          </ListItemIcon>
          <Typography color={'#f4f4f4'}>{subMenu.name}</Typography>
        </ListItemButton>)
      })}
    </List>
  </Drawer>)
}

const AppDrawer: React.FC = props => {
  const [open, setOpen] = React.useState(false)
  const [sideBarMenu, setSideBarMenu] = React.useState<any>(SIDEBAR)
  const router = useRouter()
  const route = router.route
  const [_, level1, level2, level3] = route.split('/')
  const [menuClicked, setMenuClicked] = React.useState(level2 || '')
  const store = MyStore.getStore()
  const state = store.getState()

  let roleModules;
  async function getModules() {
    const localDataRoleModules = localStorage.getItem("roleModules")
    if (localDataRoleModules && localDataRoleModules !== "undefined") {
      try {
        roleModules = JSON.parse(localDataRoleModules)
      } catch (e) {
        localStorage.removeItem("roleModules")
        try {
          const r = await events?.user?.profile?.getCurrentUser({}).unwrap()
          const respRoleModule = r?.data?.response?.role?.roleModules
          roleModules = respRoleModule
          if (Array.isArray(respRoleModule)) {
            localStorage.setItem("roleModules", JSON.stringify(respRoleModule))
          }
        } catch (err) {
          roleModules = undefined
        }
      }
    } else {
      try {
        const r = await events?.user?.profile?.getCurrentUser({}).unwrap()
        const respRoleModule = r?.data?.response?.role?.roleModules
        roleModules = respRoleModule
        if (Array.isArray(respRoleModule)) {
          localStorage.setItem("roleModules", JSON.stringify(respRoleModule))
        }
      } catch (err) {
        roleModules = undefined
      }
    }
    const access = {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      dataMaster: {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        organizationRead: useAccessValue(roleModules, Access.ORGANIZATION_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        divisionRead: useAccessValue(roleModules, Access.DIVISION_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        blockRead: useAccessValue(roleModules, Access.BLOCK_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        tphRead: useAccessValue(roleModules, Access.TPH_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        roleRead: useAccessValue(roleModules, Access.ROLE_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        employeeRead: useAccessValue(roleModules, Access.EMPLOYEE_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        materialRead: useAccessValue(roleModules, Access.MATERIAL_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        subActivityRead: useAccessValue(roleModules, Access.SUBACTIVITY_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        toolAndEquipmentRead: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        baseAndNormRead: useAccessValue(roleModules, Access.BASE_AND_NORM_READ),
      },
      traction: {
        bkmTractionRead: useAccessValue(roleModules, Access.BKM_TRACTION_READ),
        bkmTractionMaintenanceRead: useAccessValue(roleModules, Access.BKM_TRACTION_MAINTENANCE_READ),
      },
      schedule: {
        akpRead: useAccessValue(roleModules, Access.AKP_READ),
        taxationRead: useAccessValue(roleModules, Access.TAXATION_READ),
        censusRead: useAccessValue(roleModules, Access.CENSUS_READ),
        rktRead: useAccessValue(roleModules, Access.RKT_READ),
        rkbRead: useAccessValue(roleModules, Access.RKB_READ),
        rkhRead: useAccessValue(roleModules, Access.RKH_READ),
      },
      harvest: {
        bkmRead: useAccessValue(roleModules, Access.BKM_READ),
        pmaRead: useAccessValue(roleModules, Access.PMA_READ),
        bpbksRead: useAccessValue(roleModules, Access.BPBKS_READ),
        gardenTonnageRead: useAccessValue(roleModules, Access.GARDEN_TONNAGE_READ),
        pksTonnageRead: useAccessValue(roleModules, Access.PKS_TONNAGE_READ),
        spbRead: useAccessValue(roleModules, Access.SPB_READ),
        monitoringTphRead: useAccessValue(roleModules, Access.MONITORING_TPH_READ),
        spbLocalRead: useAccessValue(roleModules, Access.SPB_LOCAL_READ),
      },
      employeeAttendance: {
        employeeAttendanceRead: useAccessValue(roleModules, Access.EMPLOYEE_ATTENDANCE_READ),
      },
      takeCare: {
        bkmTakeCareRead: useAccessValue(roleModules, Access.BKM_TAKECARE_READ),
        fertilizationRead: useAccessValue(roleModules, Access.FERTILIZATION_READ),
      },
      report: {
        reportAkp: useAccessValue(roleModules, Access.REPORT_AKP),
        reportYield: useAccessValue(roleModules, Access.REPORT_YIELD),
        reportRPmb: useAccessValue(roleModules, Access.REPORT_R_PMB),
        reportRPma: useAccessValue(roleModules, Access.REPORT_PMA),
        reportRkbTakecare: useAccessValue(roleModules, Access.REPORT_RKB_TAKECARE),
        reportRkbHarvest: useAccessValue(roleModules, Access.REPORT_RKB_HARVEST),
        reportBjrPerBlock: useAccessValue(roleModules, Access.REPORT_BJR_PER_BLOCK),
        reportWageDeductionEmployee: useAccessValue(roleModules, Access.REPORT_WAGE_DEDUCTION_EMPLOYEE),
        reportWageEmployee: useAccessValue(roleModules, Access.REPORT_WAGE_EMPLOYEE),
        reportRrp: useAccessValue(roleModules, Access.REPORT_RRP),
        reportCropbook: useAccessValue(roleModules, Access.REPORT_CROPBOOK),
        reportBpbks: useAccessValue(roleModules, Access.REPORT_BPBKS),
        reportGardenTonnage: useAccessValue(roleModules, Access.REPORT_GARDEN_TONNAGE),
        reportPksTonnage: useAccessValue(roleModules, Access.REPORT_PKS_TONNAGE),
        reportBpk: useAccessValue(roleModules, Access.REPORT_BPK),
        reportBmp: useAccessValue(roleModules, Access.REPORT_BMP),
        reportRealizationBudget: useAccessValue(roleModules, Access.REPORT_REALIZATION_BUDGET),
        reportPlanBudget: useAccessValue(roleModules, Access.REPORT_PLAN_BUDGET),
        reportChapel: useAccessValue(roleModules, Access.REPORT_CHAPEL),
        reportCostTakecare: useAccessValue(roleModules, Access.REPORT_COST_TAKECARE),
        reportCostHarvest: useAccessValue(roleModules, Access.REPORT_COST_HARVEST),
        reportTotalProduction: useAccessValue(roleModules, Access.REPORT_TOTAL_PRODUCTION),
        reportBudgetRealization: useAccessValue(roleModules, Access.REPORT_BUDGETING_REALIZATION),
      },
      request: {
        myRequest: useAccessValue(roleModules, Access.MYREQUEST_READ),
        request: useAccessValue(roleModules, Access.LISTREQUEST_READ),
        warehouseManagement: useAccessValue(roleModules, Access.WAREHOUSE_READ),
      },
      news: {
        officialReport: useAccessValue(roleModules, Access.OFFICIAL_REPORT_READ),
      },
      dashboard: {
        totalProduction: useAccessValue(roleModules, Access.DASHBOARD_TOTAL_PROCUCTION),
        productionPerForeman: useAccessValue(roleModules, Access.DASHBOARD_PROCUCTION_PER_FOREMAN),
        productionPerPermanent: useAccessValue(roleModules, Access.DASHBOARD_PROCUCTION_PER_PERMANENT),
        qualityPerBlock: useAccessValue(roleModules, Access.DASHBOARD_QUALITY_FRUIT_PER_BLOCK),
        totalCareAndFertilizing: useAccessValue(roleModules, Access.DASHBOARD_TOTAL_CARE_AND_FERTILIZING),
        hasilPerawatan: useAccessValue(roleModules, Access.DASHBOARD_TREATMENT_RESULT),
        budgeting: useAccessValue(roleModules, Access.DASHBOARD_BUDGETING),
        'biaya-rawat-ha': useAccessValue(roleModules, Access.DASHBOARD_TAKE_CARE_COST_HA),
        'biaya-panen-kg': useAccessValue(roleModules, Access.DASHBOARD_HARVEST_COST_KG),
        'produksi-group': useAccessValue(roleModules, Access.DASHBOARD_PRODUCTION_PER_GROUP),
        'pmb-organization': useAccessValue(roleModules, Access.DASHBOARD_PMB_ORGANIZATION),
        'pmb-division': useAccessValue(roleModules, Access.DASHBOARD_PMB_DIVISION),
        'refraksi-pks': useAccessValue(roleModules, Access.DASHBOARD_REFRAKSI),
        'total-restan': useAccessValue(roleModules, Access.DASHBOARD_RESTAN),
      },
    }
    const data = SIDEBAR?.map(res => {
      const filterData = res?.menus?.filter(function (item: any) {
        for (const key in item) {
          if (item[key] === undefined || (item[key] === "organizations" && access.dataMaster.organizationRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "divisions" && access.dataMaster.divisionRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "blocks" && access.dataMaster.blockRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "tph" && access.dataMaster.tphRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "roles" && access.dataMaster.roleRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "employees" && access.dataMaster.employeeRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "raw-materials" && access.dataMaster.materialRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "sub-activities" && access.dataMaster.subActivityRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "tools-and-equipment" && access.dataMaster.toolAndEquipmentRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "base-and-norm" && access.dataMaster.baseAndNormRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "akp" && access.schedule.akpRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "taxations" && access.schedule.taxationRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "censuses" && access.schedule.censusRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "rkt" && access.schedule.rktRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "rkb" && access.schedule.rkbRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "rkh" && access.schedule.rkhRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "employee-attendance" && access.employeeAttendance.employeeAttendanceRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "bkm" && access.harvest.bkmRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "pma" && access.harvest.pmaRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "bpbks" && access.harvest.bpbksRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "spb" && access.harvest.spbRead === false)){ 
            return false
          } else if (item[key] === undefined || (item[key] === "bkm-takecare" && access.takeCare.bkmTakeCareRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "fertilization" && access.takeCare.fertilizationRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "official-report" && access.news.officialReport === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "my-request" && access.request.myRequest === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "list-request" && access.request.request === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "warehouse-management" && access.request.warehouseManagement === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "garden-tonnage" && access.harvest.gardenTonnageRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "pks-tonnage" && access.harvest.pksTonnageRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "monitoring-tph" && access.harvest.monitoringTphRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "spb-local" && access.harvest.spbLocalRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "bkm-takecare" && access.takeCare.bkmTakeCareRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "akp-report" && access.report.reportAkp === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "yield" && access.report.reportYield === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-pmb" && access.report.reportRPmb === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "rkb-takecare" && access.report.reportRkbTakecare === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "rkb-harvest" && access.report.reportRkbHarvest === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "bjr" && access.report.reportBjrPerBlock === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "wage-deduction" && access.report.reportWageDeductionEmployee === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "wage" && access.report.reportWageEmployee === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "rrp" && access.report.reportRrp === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "cropbook" && access.report.reportCropbook === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-pma" && access.report.reportRPma === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-garden-tonnage" && access.report.reportGardenTonnage === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-pks-tonnage" && access.report.reportPksTonnage === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-bpk" && access.report.reportBpk === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-bmp" && access.report.reportBmp === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-budgeting-plan" && access.report.reportPlanBudget === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-budgeting-realization" && access.report.reportRealizationBudget === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-capel" && access.report.reportChapel === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-cost-harvest-per-kg" && access.report.reportCostHarvest === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-cost-rawat" && access.report.reportCostTakecare === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-total-production" && access.report.reportTotalProduction === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "r-budgeting-vs-realization" && access.report.reportBudgetRealization === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "bkm-traction" && access.traction.bkmTractionRead === false)) {
            return false;
          } else if (item[key] === undefined || (item[key] === "maintenance" && access.traction.bkmTractionMaintenanceRead === false)) {
            return false;
          }
        }
        return true;
      })
      return {
        ...res,
        menus: filterData,
      }
    })
    const finalData = data?.filter(function (item: any) {
      for (const key in item) {
        if (item[key] === undefined || (item[key] === "master" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "schedule" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "attendance" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "harvest" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "take-care" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "report" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "request" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "news" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "approval" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || (item[key] === "Tasks" && item["menus"]?.length === 0)) {
          return false
        } else if (item[key] === undefined || 
          (item[key] === "dashboard" && 
            (
              (access.dashboard.totalProduction === false) && 
              (access.dashboard.totalCareAndFertilizing === false) && 
              (access.dashboard.productionPerForeman) === false && 
              (access.dashboard.productionPerPermanent === false) && 
              (access.dashboard.qualityPerBlock === false) && 
              (access.dashboard.hasilPerawatan == false) && 
              (access.dashboard.budgeting == false) &&
              (access.dashboard['biaya-rawat-ha'] == false) &&
              (access.dashboard['biaya-panen-kg'] == false) &&
              (access.dashboard['produksi-group'] == false) &&
              (access.dashboard['pmb-organization'] == false) &&
              (access.dashboard['pmb-division'] == false) &&
              (access.dashboard['refraksi-pks'] == false) &&
              (access.dashboard['total-restan'] == false)
              )
            )
          ) {
          return false;
        }
        else if (item[key] === undefined || (item[key] === "traction" && item["menus"]?.length === 0)) {
          return false
        }
      }
      return true
    })
    setSideBarMenu(finalData)
  }
  useEffect(() => {
    setOpen(false)
    return () => {
      setOpen(true)
    }
  }, [])

  useEffect(() => {
    getModules()
  }, [])

  return (<>
    <SecondaryDrawer openCloseState={[open, setOpen]} menuClicked={menuClicked} sideBarMenu={sideBarMenu} />
    <Drawer
      variant="permanent"
      open={false}
      PaperProps={{
        className: 'Arvis-drawer', sx: {
          backgroundColor: '#24272B'
        }
      }}
    >
      <DrawerHeader>
        <Box
          className={'relative mx-auto my-8'}
          sx={{ width: 50, height: 44 }}
          onClick={() => setOpen(prevState => !prevState)}
        >
          <Image
            src={'/images/LOGO_NAVBAR.svg'}
            layout={'fill'}
            objectFit={'contain'}
            alt={'Arvis Icon'}
          />
        </Box>
      </DrawerHeader>
      <Divider />
      <List sx={{ marginLeft: '-4px' }}>
        {sideBarMenu.map((menu: any) => {
          return (<IconMenu
            key={menu.key}
            active={menu.path === router.route || level2 === menu.key}
            onClick={async (event: any) => {
              try {
                if (menu.key !== level2) {
                  if (menu.key === 'dashboard') {
                    await router.push(menu.path)
                  } else {

                    setMenuClicked(menu.key)
                    if (menuClicked === menu.key) {
                      setOpen((prevState) => !prevState)
                    } else {
                      setOpen(true)
                    }
                  }
                } else {
                  if (menu.key === 'dashboard') {
                    await router.push(menu.path)
                  } else {
                    setMenuClicked(menu.key)
                    if (menuClicked === menu.key) {
                      setOpen((prevState) => !prevState)
                    } else {
                      setOpen(true)
                    }
                  }
                }
              } catch (e) {
                setOpen(false)
              }
            }}
          >
            {menu.icon}
          </IconMenu>)
        })}
      </List>
    </Drawer>
  </>)
}


const withSidebar = (Component: NextComponentType | App | any) => {
  const displayName = `withSidebar(${Component.name || 'Component'})`
  const hasInitialProps = 'getInitialProps' in Component

  type SessionWrapperProps = { router: NextRouter }

  class SessionWrapper extends React.Component<SessionWrapperProps | any, any> {
    static displayName = displayName
    static getInitialProps = hasInitialProps ? Component.getInitialProps : undefined

    constructor(props: SessionWrapperProps | any, context: any) {
      super(props, context)
    }

    render() {
      return (
        <Box className={'block md:flex with-sidebar overflow-x-hidden'}>
          <AppDrawer />
          <div className={'ml-16 md:-ml-20 w-full pl-2 md:pl-1 with-sidebar-child'}>
            <Component {...this.props} />
          </div>
        </Box>
      )
    }
  }

  return withRouter(SessionWrapper)
}

export default withSidebar