import { RoleListParams, RoleModule, RoleType } from '@app/model/Role'
import { OptionProps } from '@app/model/Base'
import { useEffect, useState } from 'react'
import events from '@domain/redux/events'
import _, { filter } from 'lodash'
import { MyStore, RootState } from '@domain/redux/store'

export const useRoleDetail = (id: RoleType['id'] | null): RoleType | null => {
  const [loaded, setLoaded] = useState(false)
  const [role, setRole] = useState<RoleType | null>(null)
  useEffect(() => {
    if (!loaded && id) {
      events.user.role.getRoleDetail({ id }).unwrap()
        .then((resp) => {
          setLoaded(true)
          setRole(resp?.data?.response)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return role
}

export const useRoleOptions = (args: RoleListParams): OptionProps<string, string, any>[] => {
  const [loaded, setLoaded] = useState(false)
  const [roles, setRoles] = useState<RoleType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.user.role.getRoleList(args).unwrap()
        .then((resp) => {
          setLoaded(true)
          setRoles(resp?.data?.response)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  if (!Array.isArray(roles)) {
    return []
  }
  
  return roles.map((role: RoleType) => ({
    id: role.id,
    value: role.id,
    displayValue: role.name
  }))
}


// export const useRoleHarvestOptions = (args: RoleListParams) => {
//   const [loaded, setLoaded] = useState(false)
//   const [dataRoles, setDataRoles] = useState<RoleType[]>([])
//   const [prevArgs, setPrevArgs] = useState<RoleListParams | null>(null)
//   const [filteredData, setFilteredData] = useState<RoleType[]>([])

//   useEffect(() => {
//     if (!loaded) {
//       events.user.role.getRoleList(args).unwrap()
//         .then((resp) => {
//           setDataRoles(resp?.data?.response)
//           setFilteredData(resp.data?.response || [])
//           setLoaded(true)
//         })
//         .catch((e) => {
//           setLoaded(true)
//         })
//     }
//   }, [])
//   useEffect(() => {
//     if (_.isEqual(args, prevArgs)) {
//       const newData = dataRoles.filter((d) => {
//         return d.organization?.id === args.organizationId
//       })
//       setFilteredData(newData)
//       setPrevArgs(args)
//     }
//   }, [args])
//   return filteredData.filter((e) => e.roleCategory === 'Panen')?.map((e) => {
//     return {
//       id: e.id,
//       value: e.id,
//       displayValue: e.name
//     }
//   })
// }

// export const useRoleTakeCareOptions = (args: RoleListParams) => {
//   const [loaded, setLoaded] = useState(false)
//   const [dataRoles, setDataRoles] = useState<RoleType[]>([])
//   const [prevArgs, setPrevArgs] = useState<RoleListParams | null>(null)
//   const [filteredData, setFilteredData] = useState<RoleType[]>([])

//   useEffect(() => {
//     if (!loaded) {
//       events.user.role.getRoleList(args).unwrap()
//         .then((resp) => {
//           setDataRoles(resp?.data?.response)
//           setFilteredData(resp.data?.response || [])
//           setLoaded(true)
//         })
//         .catch((e) => {
//           setLoaded(true)
//         })
//     }
//   }, [])
//   useEffect(() => {
//     if (_.isEqual(args, prevArgs)) {
//       const newData = dataRoles.filter((d) => {
//         return d.organization?.id === args.organizationId
//       })
//       setFilteredData(newData)
//       setPrevArgs(args)
//     }
//   }, [args])
//   return filteredData.filter((e) => e.roleCategory === 'Rawat')?.map((e) => {
//     return {
//       id: e.id,
//       value: e.id,
//       displayValue: e.name
//     }
//   })
// }


// This code for temporary due to alot of module have used useRoleOptions

export const useRoleInEmployeeOptions = (args: RoleListParams): OptionProps<string, string, any>[] => {
  const [loaded, setLoaded] = useState(false)
  const [roles, setRoles] = useState<RoleType[]>([])
  const [prevArgs, setPrevArgs] = useState<string>('')
  const isSuperAdmin = MyStore?.getStore()?.getState()?.user?.currentUser?.data?.role?.isSuperAdmin

  useEffect(() => {
    const currentOrgId = args.organizationId || ''
    console.log('🔍 Role hook - organizationId:', currentOrgId, 'loaded:', loaded, 'prevArgs:', prevArgs)
    
    if (!loaded || prevArgs !== currentOrgId) {
      if (currentOrgId) {
        console.log('📡 Fetching roles for organizationId:', currentOrgId)
        events.user.role.getRoleList(args).unwrap()
          .then((resp) => {
            console.log('📊 Full response:', resp)
            console.log('📊 Response data:', resp?.data)
            // API list mengembalikan array langsung
            const rolesData = resp?.data?.response || resp?.data || []
            console.log('✅ Roles fetched:', rolesData?.length || 0, 'roles')
            setLoaded(true)
            setRoles(Array.isArray(rolesData) ? rolesData : [])
            setPrevArgs(currentOrgId)
          })
          .catch((e) => {
            console.error('❌ Failed to fetch roles:', e)
            setLoaded(true)
            setPrevArgs(currentOrgId)
          })
      } else {
        console.log('⚠️ No organizationId, clearing roles')
        setRoles([])
        setLoaded(true)
        setPrevArgs(currentOrgId)
      }
    }
  }, [args.organizationId])
  if (!Array.isArray(roles)) {
    return []
  }
  
  if (!isSuperAdmin) {
    const rolesFilter = roles.filter((r) => r?.isSuperAdmin === false).map((role: RoleType) => ({
      id: role.id,
      value: role.id,
      displayValue: role.name,
      org: role?.organization
    }))
    return rolesFilter
  } else {
    return roles.map((role: RoleType) => ({
      id: role.id,
      value: role.id,
      displayValue: role.name,
      org: role?.organization
    }))
  }
}

export const moduleTreeToFlat = (roles: RoleModule[]) => {
  const flat = []
  for (const level1 of roles) {
    for (const level2 of (level1?.children || [])) {
      for (const level3 of (level2?.children || [])) {
        flat.push(level3?.id)
      }
    }
  }
  return flat
}