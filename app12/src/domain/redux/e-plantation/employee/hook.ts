import { useEffect, useState } from 'react'
import { OrganizationType } from '@app/model/Organization'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { EmployeeListParams, EmployeeType } from '@app/model/Employee'
import { OptionProps, OptionApproverProps, AutoCompleteOptionProps, OptionsAutoCompleteProps } from '@app/model/Base'
import * as _ from 'lodash'
import { BlockListParams } from '@app/model/Block'
import { useBlockListForeman } from '../block/hook'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'


export const formatOption = (item: any): OptionsAutoCompleteProps => ({
  id: item.id,
  value: item.id,
  label: item?.name + ' - ' + item?.nip + ' - ' + item?.role?.name
})



/**
 * @description get employee list
 * @param {EmployeeListParams} args
 * @return {OrganizationType} return its OrganizationType instance
 */
export const useEmployees = (args: EmployeeListParams) => {
  const employeesList = useSelector((state: RootState) => state.ePlantation.employee.employeesList.data || [])
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<EmployeeType[]>([])
  const [filteredData, setFilteredData] = useState<EmployeeType[]>([])
  const [filteredDataByDiv, setFilteredDataByDiv] = useState<EmployeeType[]>([])
  const [prevArgs, setPrevArgs] = useState<EmployeeListParams | null>(null)
  useEffect(() => {
    // if (!loaded) {
    // if ( (args.division || args.name || args.organization || args.role || args.typeCategory || args.typeEmployee)) {
    events.ePlantation.employee.getEmployeeList(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<EmployeeType[], HTTPErrorType>>) => {
        const responseData = resp.data?.response
        const safeData = Array.isArray(responseData) ? responseData : []
        setData(safeData)
        setFilteredData(safeData)
        setLoaded(true)
      })
      .catch((e) => {
        setLoaded(true)
      })
    // } else {
    //   setData(employeesList || [])
    //   setFilteredData(employeesList || [])
    //   setLoaded(true)
    // }
    // }
  }, [
    args?.division,
    args?.name,
    args?.organization,
    args?.role,
    args?.typeCategory,
    args?.typeEmployee
  ])
  useEffect(() => {
    if (!_.isEqual(args, prevArgs)) {
      const newData = data.filter((d) => {
        const org = d?.userDivisions?.map((e) => e?.division?.organization?.id)
        // const org = d?.organization?.includes(",") ? d?.organization?.split(",") : [d?.organization]
        const divs = d?.userDivisions?.map((e) => e?.division?.id)
        return (d?.typeEmployee?.id === args?.typeEmployee) || (d?.role?.id === args?.role) || (divs?.find((e) => e === args.division)) || (org?.find((e) => e == args.organization))
      })
      setFilteredData(newData)
      setPrevArgs(args)
    }
  }, [args])

  return filteredData
}


export const useEmployeeOptionApprovers = (args: EmployeeListParams): OptionApproverProps<string, string, string, string>[] => {
  const employees = useEmployees(args) || []
  if (!Array.isArray(employees)) {
    return []
  }
  return employees.map((employee) => ({
    id: employee.id,
    roleId: employee.role?.id,
    value: employee.id,
    displayValue: `${employee?.name} - ${employee?.role?.name} - ${employee?.nip}` || '-',
  }))
}

/**
 * @description get employee list
 * @param {EmployeeListParams} args
 * @return {OrganizationType} return its OrganizationType instance
 */

export const useManagerOptions = (args: EmployeeListParams): AutoCompleteOptionProps[] => {
  const managers = useEmployees(args) || []
  return managers.map((manager) => ({
    id: manager.id,
    value: manager.id,
    label: manager?.name + ' - ' + manager?.nip + ' - ' + manager?.role?.name
  }))
}



export const useEmployeeOptions = (args: EmployeeListParams): OptionProps[] => {
  const employees = useEmployees(args) || []
  return employees.map((e) => {
    return {
      id: e.id,
      value: e.id,
      displayValue: e?.name + ' - ' + e?.nip + ' - ' + e?.role?.name,
      role: e?.role?.id,
      roleCategory: e?.role?.roleCategory
    }
  })
}

export const useAssistantDivision = (args: EmployeeListParams): any[] => {
  const employees = useEmployees(args) || []
  return employees.map((employee) => ({
    id: employee.id,
    value: employee.id,
    // @ts-ignore
    displayValue: `${employee.name} - ${employee.nip} - ${employee.role.name}`
  }))

}

export const useEmployeeOptionsAutoboxReused = (args: EmployeeListParams) => {
  const employees = useEmployees(args) || []
  return employees.map((e) => {
    return {
      id: e.id,
      value: e.id,
      displayValue: e?.nip + ' - ' + e.name,
      role: e?.role?.id
    }
  })
}

export const useEmployeeOptionsAutobox = (args: EmployeeListParams) => {
  const employees = useEmployees(args) || []
  return employees.map((e) => {
    return {
      id: e.id,
      value: e.id,
      label: e?.nip + ' - ' + e.name,
      role: e?.role?.id,
      typeEmployee: e?.typeEmployee?.id
    }
  })
}

export const useEmployeeOptionsAutoSelect = (args: EmployeeListParams) => {
  const employees = useEmployees(args)
  return employees.map((e) => {
    return {
      id: e?.id,
      value: e?.id,
      label: e?.name + ' - ' + e?.nip + `${e?.role !== null ? ` - ${e.role?.name}` : `${''}`}`,
      role: e?.role?.id,
      roleCategory: e?.role?.roleCategory
    }
  })
}

export const useForemanOptionsAutobox = (args: BlockListParams, position?: string) => {
  const employees = useBlockListForeman(args) || []
  if (position) {
    return employees?.filter((r) => r?.position === position).map((e) => {
      return {
        id: e.id,
        value: e.id,
        label: e?.nip + ' - ' + e.name,
        role: e?.role?.id
      }
    })
  } else {
    return employees?.map((e) => {
      return {
        id: e.id,
        value: e.id,
        label: e?.nip + ' - ' + e.name,
        role: e?.role?.id
      }
    })
  }
}

export const useForemanOptionsHarvestForemanAutoBox = (args: BlockListParams) => {
  const employees = useBlockListForeman(args) || []
  if (args.division && Array.isArray(employees)) {
    const data = employees?.filter(e => e?.position === 'Mandor Panen')?.map(e => ({
      id: e.id,
      value: e.id,
      label: e.nip + ' - ' + e.name,
      role: e.role?.id!
    }))
    return data!
  }
}


export const useForemanListTopOptionProps = (args: BlockListParams) => {
  const employees = useBlockListForeman(args) || []
  if (args.division && Array.isArray(employees)) {
    const data = employees.filter(e => e?.position === 'Mandor Panen')?.map(e => ({
      id: e.id,
      value: e.id,
      label: e.nip + ' - ' + e.name,
    }))
    return data! || []
  } else {
    return []
  }
}


export const useAssistantDivisionAutoComplete = (args: EmployeeListParams): any[] => {
  const employees = useEmployees(args) || []
  const arrById = new Map(employees?.map((e => [e?.id, e])))
  const uniques = [...arrById?.values()]
  return uniques?.map((e) => ({
    id: e?.id,
    value: e.id,
    label: e?.name + ' - ' + e?.nip + ' - ' + e?.role?.name
  }))
}

export const useCreateEditDivisionAutoComplete = (args: EmployeeListParams): any[] => {
  const employees = useEmployees(args) || []
  return employees.map((e) => ({
    id: e.id,
    value: e.id,
    label: e?.name + ' - ' + e?.nip + ' - ' + e?.role?.name
  }))
}


/**
 * @description get employee list
 * @param {organizationId, roleCategory} args
 * @return {OptionsAutoCompleteProps[]} return its OptionAutuCompleteProps[]
 */

export const useUsersByOrganization = (organizationId?: string, roleCategory?: string): OptionsAutoCompleteProps[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<EmployeeType[]>([])
  const [filteredData, setFilteredData] = useState<EmployeeType[]>([])
  const [filteredDataByDiv, setFilteredDataByDiv] = useState<EmployeeType[]>([])
  const [prevArgs, setPrevArgs] = useState<EmployeeListParams | null>(null)
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.employee.getEmployeeList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<EmployeeType[], HTTPErrorType>>) => {
          setData(resp.data?.response || [])
          setFilteredData(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  const newLocal = useSelector((state: RootState) => state.ePlantation.employee?.employeesList.data || [])
  const users = newLocal
  if (users && organizationId) {
    const filtered = users.filter(
      (user: any) =>
        user?.userDivisions?.some((d: any) => d?.division?.organization?.id === organizationId) &&
        user?.role?.roleCategory?.some((d: any) => d?.toLowerCase() === roleCategory?.toLowerCase())
      // user?.role?.roleCategory?.toLowerCase() == roleCategory?.toLowerCase(),
    )
    return filtered.map(formatOption)
  }
  return []
}



/**
 * @description get employee list
 * @param {organizationId} args
 * @return {OptionsAutoCompleteProps[]} return its OptionAutuCompleteProps[]
 */

export const useUserAssistantByOptions = (organizationId?: string): OptionsAutoCompleteProps[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<EmployeeType[]>([])
  const [filteredData, setFilteredData] = useState<EmployeeType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.employee.getEmployeeList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<EmployeeType[], HTTPErrorType>>) => {
          setData(resp?.data?.response || [])
          setFilteredData(resp?.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  const newLocal = useSelector((state: RootState) => state.ePlantation.employee?.employeesList.data || [])
  const users = newLocal
  if (users && organizationId) {
    const filtered = users.filter((user: any) =>
      user?.userDivisions?.some((d: any) => d?.division?.organization?.id === organizationId),
    )
    return filtered.map(formatOption)
  }
  return []
}


/**
 * @description get employee list
 * @param {divisionList} args
 * @return {employeeListToOptionProps[]} return its employeeListToOptionProps[]
 */

export const employeeListToOptionProps = (employeeList: EmployeeType[]): OptionProps<any, any, any>[] => {
  return employeeList?.map((emp) => ({
    id: emp?.id,
    value: emp?.id,
    displayValue: `${emp?.name} - ${emp?.nip} - ${emp?.role?.name}`,
    userDivisions: emp?.userDivisions,
  }))
}

export const employeeListToOptionSearch = (employeeList: EmployeeType[]): OptionProps<any, any, any>[] => {
  return employeeList.map((e) => {
    return {
      id: e.id,
      value: e.id,
      label: e?.nip + ' - ' + e.name,
      role: e?.role?.id,
      typeEmployee: e?.typeEmployee?.id,
      displayValue: e?.name + ' - ' + e?.nip + ' - ' + e?.role?.name,
      roleCategory: e?.role?.roleCategory
    }
  })
}