import events from '@domain/redux/events'
import { RootState } from '@domain/redux/store'
import { NextRouter } from 'next/router'
import { Ref } from 'react'

export interface ComponentProps<RefType = any> {
  db: RootState
  dispatch: typeof events
  router: NextRouter
  className?: string
  ref?: Ref<RefType>
  children?: JSX.Element | JSX.Element[]
  id?: string
  submit?: any
  prevValues?: any
  setFormValues?: any
}

export interface ArgsOptions {
  options?: {
    headers?: any
  }
}