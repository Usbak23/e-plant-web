import { AssistantListParams } from "@app/model/Assistant";
import { GET_ASISTANT_DIVISIONS_LIST_REQUEST } from "@domain/redux/e-plantation/assistant/constants";
import { actionThunk } from "@domain/redux/utils/action";
import { System } from "@domain/services/System";

export const getAssistantList = actionThunk<ReturnType<System['ePlantation']['assistant']['assistants']>, AssistantListParams>(GET_ASISTANT_DIVISIONS_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.assistant.assistants
})