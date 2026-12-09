import { RoleModuleAccess } from "@app/model/Role";
import { User } from "@app/model/User";
import { useEffect, useState } from "react";
import events from "@domain/redux/events";
import { AxiosResponse } from "axios"
import { HTTPErrorType, RESTAPIResponse } from "@app/model/ResponseType"

export const useAccessList = () => {
  const [loaded, setLoaded] = useState(false)
  const [accessList, setAccessList] = useState<RoleModuleAccess[]>([])
  useEffect(() => {
    if (!loaded) {
      events.user.profile.getCurrentUser({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<User, HTTPErrorType>>) => {
          setAccessList(resp?.data?.response?.role?.roleModules || [])
          setLoaded(true)
        }).catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return accessList
}

export const useAccessValue = (roleModules: RoleModuleAccess[], slug: string) => {
  const accessList = roleModules
  if (accessList) {
    const booleanAccess = accessList.find((r) => r.slug === slug)?.slug?.toString()
    if (Boolean(booleanAccess) === true) {
      return true
    } else {
      return false
    }
  }
}