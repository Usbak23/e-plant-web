import { ArgsOptions } from "./ComponentProps";

export interface AssistantType {
  name?: string
  id: string
  nip?: string
  email?: string
  data?: {
    id: string
    nip?: string
    email?: string
  }
}

export type AssistantListParams = {
  name?: AssistantType['name']
}