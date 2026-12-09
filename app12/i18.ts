import { NextComponentType, NextPageContext } from 'next'
import { useTranslation as originalUseTranslation } from 'react-i18next'

export const fallback = 'en'
export const includeDefaultNamespaces = (ns: string[]) => {
  return ['common', ...ns]
}
export const useTranslation = originalUseTranslation
export type I18nPage<P = {}> = NextComponentType<
  NextPageContext,
  { namespacesRequired: string[] },
  P & { namespacesRequired: string[] }
>