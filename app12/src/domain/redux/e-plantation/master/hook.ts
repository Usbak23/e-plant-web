import {OptionProps, StandardType} from '@app/model/Base'
import {AllLoadParams, AllLoadType, ModuleAccess, ModuleAccessParam, SupervisionType, TypeEmployee, TypeEmployeeParams, TypeWorkstatus, UnitLoadParams, UnitLoadType} from '@app/model/Master'
import {useEffect, useState} from 'react'
import events from '@domain/redux/events'
import {HTTPErrorType, RESTAPIResponse, StandardSuccessOrError} from '@app/model/ResponseType'
import {AxiosResponse} from 'axios'
import {RoleCategory} from '@app/model/Role'
import {BlockType} from '@app/model/Block'
import {ArgsOptions} from '@app/model/ComponentProps'
import {User} from '@app/model/User'
import {MyStore, RootState} from '@domain/redux/store'
import {useDispatch, useSelector} from 'react-redux'
import {getAllLoad, unitLoad} from './actions'

/**
 * @description get OptionProps[] of TypeEmployee[]
 * @param {TypeEmployeeParams} args
 * @return {OptionProps}
 */
export const useTypeEmployeeOptions = (args: TypeEmployeeParams): OptionProps<string, string, any>[] => {
  const [loaded, setLoaded] = useState(false)
  const [typesEmployee, setTypesEmployee] = useState<TypeEmployee[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.typeEmployees(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<TypeEmployee[], HTTPErrorType>>) => {
          const responseData = resp?.data?.response
          setTypesEmployee(Array.isArray(responseData) ? responseData : [])
          setLoaded(true)
        })
        .catch((_e) => {
          setLoaded(true)
        })
    }
  }, [])
  if (!Array.isArray(typesEmployee)) {
    return []
  }
  return typesEmployee.map((employee) => ({
    id: employee?.id, value: employee?.id, displayValue: employee?.name
  }))
}

/**
 * @description get all available modules access permission of e-plantation
 * @param {ModuleAccessParam} args
 * @return {ModuleAccess[]}
 */
export const useModules = (args: ModuleAccessParam): ModuleAccess[] => {
  const [loaded, setLoaded] = useState(false)
  const [modules, setModules] = useState<ModuleAccess[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getModules(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<ModuleAccess[], HTTPErrorType>>) => {
          setModules(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((_e) => {
          setLoaded(true)
        })
    }
    return () => {
      setModules([])
      setLoaded(false)
    }
  }, [])

  return modules
}




export interface ModuleTreeNode {
  value: string
  label: string
  depth: 'level1' | 'level2' | 'level3'
  children?: ModuleTreeNode[]
}

/**
 * @description get the tree of modules that satisfying `react-tree-select` module
 * the children is array of the node
 * @return {ModuleTreeNode[]}
 */
export const useModulesTree = (): ModuleTreeNode[] => {
  const isSuperAdmin = MyStore?.getStore()?.getState()?.user?.currentUser?.data?.role?.isSuperAdmin
  const modules = useModules({})

  const tree: ModuleTreeNode[] = modules
    .map((level1) => {
      const level1Children: ModuleTreeNode[] = (level1?.children || [])
        .map((level2) => {
          const rawLevel2Children: ModuleTreeNode[] = (level2?.children || []).map((level3) => ({
            value: level3?.id,
            label: level3?.name || '-',
            depth: 'level3' as const,
          }))

          let level2Children = rawLevel2Children
          if (!isSuperAdmin && level2?.name === 'Organisasi') {
            level2Children = rawLevel2Children.filter((level3) => level3?.label !== 'Mengelola Organisasi')
          } else if (!isSuperAdmin && level2?.name === 'Peran') {
            level2Children = rawLevel2Children.filter((level3) => level3?.label !== 'Mengelola Peran')
          }

          return {
            value: level2.id,
            label: level2.name || '-',
            ...(level2Children.length === 0 ? {} : {children: level2Children}),
            depth: 'level2' as const,
          }
        })
        .filter((level2) => (level2.children || []).length > 0)

      return {
        value: level1.id,
        label: level1?.name || '-',
        ...(level1Children.length === 0 ? {} : {children: level1Children}),
        depth: 'level1' as const,
      }
    })
    .filter((level1) => (level1.children || []).length > 0)

  return tree
}

export const flattenModulesTree = (tree: ModuleTreeNode[]): ModuleTreeNode[] => {
  const flat: ModuleTreeNode[] = []
  tree.forEach((level1) => {
    ;(level1?.children || []).forEach((level2) => {
      ;(level2?.children || []).forEach((level3) => {
        flat.push(level3)
      })
    })
  })
  return flat
}

export const useFlatModules = (): {value: string, label: string, depth: string}[] => {
  const tree = useModulesTree()
  return flattenModulesTree(tree)
}

/**
 * @description get OptionProps[] of CategoryOptions
 * @return {CategoryOptions[]}
 */
export const useRoleCategoryOptions = (): OptionProps<RoleCategory, RoleCategory, RoleCategory>[] => {
  return [
    {id: 'Rawat', value: 'Rawat', displayValue: 'Rawat'},
    {id: 'Panen', value: 'Panen', displayValue: 'Panen'},
    {id: 'Transportasi', value: 'Transportasi', displayValue: 'Transportasi'},
  ]
}

export const useYearRangeOptions = (): OptionProps[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<number[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getYearRange({}).unwrap()
        .then((_resp: AxiosResponse<RESTAPIResponse<number[]>>) => {
          setData(_resp.data?.response || [])
          setLoaded(true)
        })
        .catch((_e: any) => {
          setLoaded(true)
        })
    }
  }, [])
  if (!Array.isArray(data)) {
    return []
  }
  return data.map((d) => {
    return {
      id: `${d}`,
      value: `${d}`,
      displayValue: `${d}`,
    }
  })
}



export const useRangeMonths = (): OptionProps[] => {
  const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Ahustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  return monthNames.map((y, i) => ({id: (i + 1).toString(), value: (i + 1).toString(), displayValue: y, }))
}


/**
 * @description getUomOptions
 * @return {OptionProps[]}
 */
export const useUomOptions = (): OptionProps<string, string, any>[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<StandardType[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getUom({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<StandardType[], HTTPErrorType>>) => {
          setData(resp.data.response || [])
          setLoaded(true)
        })
        .catch((_e) => {
          setLoaded(true)
        })
    }
  }, [])
  return data.map((d) => ({
    id: d.id, value: d.id, displayValue: d.name
  }))
}


export const useSupervisionOptions = (): OptionProps<string, string, any>[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<StandardType[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getForeman({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<StandardType[], HTTPErrorType>>) => {
          setData(resp.data.response || [])
          setLoaded(true)
        })
        .catch((_e) => {
          setLoaded(true)
        })
    }
  }, [])
  return data.map((d) => ({
    id: d.id, value: d.id, displayValue: d.name
  }))
}

export const useWorkStatusList = () => {
  const [loaded, setLoaded] = useState(false)
  const [works, setWorks] = useState<TypeWorkstatus[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getWorkStatus({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<TypeWorkstatus[], HTTPErrorType>>) => {
          setWorks(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })

    }
  }, [])
  return works
}

export const worksListToOptionProps = (workList: TypeWorkstatus[]): OptionProps<string, string, any>[] => {
  return workList.map((org) => ({
    id: org.id,
    value: org.id,
    displayValue: org.name,
  }))
}

/**
 * @description get All OptionProps of TypeWorkstatus
 * @return {OptionProps[]} OptionProps of TypeWorkstatus
 */
export const useWorkStatusOptions = () => {
  const works = useWorkStatusList()
  return worksListToOptionProps(works)
}



// export const useSupervisionList = (args: SupervisionType): User[] => {
//   const [data, setData] = useState<User[]>([])

//   useEffect(() => {
//     events.ePlantation.master.getSupervisions(args).unwrap()
//       .then((resp: AxiosResponse<RESTAPIResponse<User[], HTTPErrorType>>) => {
//         setData(resp.data?.response || [])
//       })
//       .catch(() => { })
//   }, [args?.id])
//   return data || []
// }

// export const usesupervisiontatusOptions = (args: SupervisionType): OptionProps[] => {
//   const data = useSupervisionList(args)
//   return data.map((supervision) => ({
//     id: supervision.id,
//     value: supervision.id,
//     displayValue: supervision?.name || '-',
//   }))
// }

export const useCategoryChapel = (args: any): OptionProps[] => {
  const data = ["Mulai", "Melanjutkan"]
  return data.map((e) => ({
    id: e,
    value: e,
    displayValue: e,
  }))
}


export const useSupervisionList = () => {
  const [loaded, setLoaded] = useState(false)
  const [supervision, setsupervision] = useState<SupervisionType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getSupervisions({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<SupervisionType[], HTTPErrorType>>) => {
          setsupervision(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })

    }
  }, [])
  return supervision
}

export const supervisionListToOptionProps = (workList: SupervisionType[]): OptionProps<string, string, any>[] => {
  return workList.map((org) => ({
    id: org.id,
    value: org.id,
    displayValue: org.name,
  }))
}

/**
 * @description get All OptionProps of SupervisionType
 * @return {OptionProps[]} OptionProps of SupervisionType
 */
export const usesupervisiontatusOptions = () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const supervision = useSupervisionList()
  return supervisionListToOptionProps(supervision)
}


/**
 * @description get all available modules access permission of e-plantation
 * @param {AllLoadParams} args
 * @return {AllLoadType[]}
 */
export const useAllLoads = (args: AllLoadParams): AllLoadType[] => {
  const [loaded, setLoaded] = useState(false)
  const [allLoads, setAllLoads] = useState<AllLoadType[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.getAllLoad(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<AllLoadType[], HTTPErrorType>>) => {
          setAllLoads(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((_e) => {
          setLoaded(true)
        })
    }
    return () => {
      setAllLoads([])
      setLoaded(false)
    }
  }, [])

  return allLoads
}

export const useAllLoadOptions = (): OptionProps[] => {
  const allLoads = useRawLoads()
  return allLoads?.map((load) => ({
    id: load?.id || '',
    value: load?.id || '',
    displayValue: load?.name || '-'
  }))
}

export const useRawLoads = (): AllLoadType[] => {
  const dispatch = useDispatch()
  const loadsRaw = useSelector((state: RootState) => state?.ePlantation?.master?.allLoad?.data || [])
  useEffect(() => {
    dispatch(getAllLoad({}))
  }, [])
  return loadsRaw
}


export const useRawUnitLoads = (): UnitLoadType[] => {
  const dispatch = useDispatch()
  const unitLoadsRaw = useSelector((state: RootState) => state?.ePlantation?.master?.unitLoad?.data)
  useEffect(() => {
    dispatch(unitLoad({}))
  }, [])
  return unitLoadsRaw
}

export const useUnitLoadOptions = (): OptionProps[] => {
  const unitLoads = useRawUnitLoads()
  return unitLoads?.map((unit) => ({
    id: unit?.id,
    value: unit?.id,
    displayValue: unit?.name
  }))
}

/**
 * @description get all available modules access permission of e-plantation
 * @param {UnitLoadParams} args
 * @return {UnitLoadType[]}
 */
export const useUnitLoads = (args: UnitLoadParams): UnitLoadType[] => {
  const [loaded, setLoaded] = useState(false)
  const [unitLoads, setUnitLoads] = useState<UnitLoadType[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.master.unitLoad(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<UnitLoadType[], HTTPErrorType>>) => {
          setUnitLoads(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((_e) => {
          setLoaded(true)
        })
    }
    return () => {
      setUnitLoads([])
      setLoaded(false)
    }
  }, [])

  return unitLoads
}