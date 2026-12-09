import { OptionProps } from "@app/model/Base";
import { RootState } from "@domain/redux/store";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AssistantListParams, AssistantType } from "@app/model/Assistant";
import { getAssistantList } from "@domain/redux/e-plantation/assistant/actions";

export const useRawAsistantsDivisions = (): AssistantType[] => {
  const dispatch = useDispatch()
  const listUser = useSelector((state: RootState) => state.ePlantation?.assistant?.assistants?.data || [])
  useEffect(() => {
    if (listUser.length === 0) {
      dispatch(getAssistantList({}))
    }
  }, [])

  return listUser
}

export const useAssistantDivisionOptions = (): OptionProps<string, string, string>[] => {
  const asistants = useRawAsistantsDivisions()
  return asistants.map((asistant) => ({
    id: asistant.id,
    value: asistant.id,
    displayValue: `${asistant?.name} - ${asistant?.nip}`,
  }))
}

export const useAsistantDivisionById = (asistantId: string): AssistantType | any => {
  const asistants = useRawAsistantsDivisions()
  return asistants.find((asistant) => asistant.id === asistantId)
}