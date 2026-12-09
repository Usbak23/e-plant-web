import { StandardParam } from "@app/model/Base";
import { GET_MANAGER_ESTATE_LIST_REQUEST } from "@domain/redux/e-plantation/manager/constants";
import { actionThunk } from "@domain/redux/utils/action";
import { System } from "@domain/services/System";

export const getManagerList = actionThunk<ReturnType<System['ePlantation']['manager']['managers']>, StandardParam>(GET_MANAGER_ESTATE_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.manager.managers
})