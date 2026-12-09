import * as _ from 'lodash'
import { isNil } from 'lodash'
import omitBy from 'lodash/omitBy'
import isUndefined from 'lodash/isUndefined'
import isEmpty from 'lodash/isEmpty'
import isInteger from 'lodash/isInteger'

// eslint-disable-next-line valid-jsdoc
/**
 * @description clean any object from null, undefined, and empty spaces
 * @param {T as obj} obj
 * @return {Partial<T>} object
 */
export const cleanObject = <T extends object = Record<any, any>>(
  obj: T
): Partial<T> => {
  const cleanFromUndefinedAndNull = omitBy(obj, isNil)
  return omitBy(cleanFromUndefinedAndNull, (val: any) => val === '') as T
}

// eslint-disable-next-line valid-jsdoc
/**
 * Fancy ID generator that creates 20-character string identifiers with the following properties:
 *
 * 1. They're based on timestamp so that they sort *after* any existing ids.
 * 2. They contain 72-bits of random data after the timestamp so that IDs won't collide with other clients' IDs.
 * 3. They sort *lexicographically* (so the timestamp is converted to characters that will sort properly).
 * 4. They're monotonically increasing.  Even if you generate more than one in the same timestamp, the
 *    latter ones will sort after the former ones.  We do this by using the previous random bits
 *    but "incrementing" them by 1 (only in the case of a timestamp collision).
 *
 *    https://gist.github.com/mikelehen/3596a30bd69384624c11
 */

export const akpPercentFunc = (akpPercent: any) => {
  if (isUndefined(akpPercent)) {
    return '-'
  } else {
    return `${akpPercent}`
  }
}

export const roleName = (objForeman: any) => {
  if (isEmpty(objForeman)) {
    return '-'
  } else {
    if (!isEmpty(objForeman?.role)) {
      return `${objForeman?.name} - ${objForeman?.nip} - ${objForeman?.role?.name}`
    } else {
      return `${objForeman?.name} - ${objForeman?.nip}`
    }
  }
}

export const generateId = (function () {
  // Modeled after base64 web-safe chars, but ordered by ASCII.
  const PUSH_CHARS =
    '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'

  // Timestamp of last push, used to prevent local collisions if you push twice in one ms.
  let lastPushTime = 0

  // We generate 72-bits of randomness which get turned into 12 characters and appended to the
  // timestamp to prevent collisions with other clients.  We store the last characters we
  // generated because in the event of a collision, we'll use those same characters except
  // "incremented" by one.
  const lastRandChars: any[] = []

  return function () {
    let i
    let now = new Date().getTime()
    const duplicateTime = now === lastPushTime
    lastPushTime = now

    const timeStampChars = new Array(8)
    for (i = 7; i >= 0; i--) {
      timeStampChars[i] = PUSH_CHARS.charAt(now % 64)
      // NOTE: Can't use << here because javascript will convert to int and lose the upper bits.
      now = Math.floor(now / 64)
    }
    if (now !== 0)
      throw new Error('We should have converted the entire timestamp.')

    let id = timeStampChars.join('')

    if (!duplicateTime) {
      for (i = 0; i < 12; i++) {
        lastRandChars[i] = Math.floor(Math.random() * 64)
      }
    } else {
      // If the timestamp hasn't changed since last push, use the same random number, except incremented by 1.
      // @ts-ignore
      for (i = 11; i >= 0 && lastRandChars[i] === 63; i--) {
        lastRandChars[i] = 0
      }
      lastRandChars[i]++
    }
    for (i = 0; i < 12; i++) {
      id += PUSH_CHARS.charAt(lastRandChars[i])
    }
    if (id.length != 20) throw new Error('Length should be 20.')

    return id
  }
})()

export const filteryears = (params: any) => {
  const objTemp = { 0: '', 1: '' }
  if (params !== null || params !== undefined) {
    if (params?.length <= 2) {
      return params.join(', ')
    } else if (params.length >= 3) {
      for (let i = 0; i < params.length; i++) {
        if (i === 0) {
          objTemp[0] = params[i]
        }
        if (i === 1) {
          objTemp[1] = params[i]
        }
      }
      return `${objTemp[0]}, ${objTemp[1]}...`
    }
  } else {
    return '-'
  }
}

export const fixedTwoNum = (value: number) => {
  return Math.round(value * 100) / 100
  // return (Math.round(value * 100) / 100).toLocaleString('id-ID')
}

export const filterBlocks = (params: any) => {
  const objTemp = { 0: '', 1: '' }
  if (params.length <= 2) {
    return params.join(', ')
  } else if (params.length >= 3) {
    for (let i = 0; i < params.length; i++) {
      if (i === 0) {
        objTemp[0] = params[i]
      }
      if (i === 1) {
        objTemp[1] = params[i]
      }
    }
    return `${objTemp[0]}, ${objTemp[1]}...`
  }
}

export const fixedIntoThreeNumbers = (param: number | undefined | null) => {
  if (param !== undefined || param !== null) {
    if (isInteger(param)) {
      return param
    } else if (
      (param !== null && param !== undefined && !!(param % 1)) ||
      !isInteger(param)
    ) {
      return param?.toFixed(2)
    }
  } else {
    return '-'
  }
}

export const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
})

// Format number with thousand separators and add "Kg"
export const formatWithUnit = (value : number) => {
  const formattedNumber = value.toLocaleString('id-ID'); // Adds thousand separators
  return `${formattedNumber} Kg`;
};

export const months = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

export const monthsWihtIndex = [
  ['01', 'Januari'],
  ['02', 'Februari'],
  ['03', 'Maret'],
  ['04', 'April'],
  ['05', 'Mei'],
  ['06', 'Juni'],
  ['07', 'Juli'],
  ['08', 'Agustus'],
  ['09', 'September'],
  ['10', 'Oktober'],
  ['11', 'November'],
  ['12', 'Desember'],
]

export const getDateTimeWithMonths = (dateTimeString: string | undefined) => {
  if (!dateTimeString) {
    return '-'
  } else {
    const arrTime = dateTimeString?.split('-')
    const monthIndex = arrTime[1]
    const tempObjDate = {
      date: arrTime[2]?.split('T')[0],
      year: arrTime[0],
      month: '',
    }
    for (let i = 0; i < monthsWihtIndex.length; i++) {
      if (monthsWihtIndex[i][0] === monthIndex) {
        tempObjDate.month = monthsWihtIndex[i][1]
      }
    }
    return `${tempObjDate.date} ${tempObjDate.month} ${tempObjDate.year}`
  }
}
export const getDateTimeWithMonth = (dateTimeString: string | undefined) => {
  if (!dateTimeString) {
    return '-'
  } else {
    const arrTime = dateTimeString?.split('-')
    const monthIndex = arrTime[1]
    const tempObjDate = {
      date: arrTime[2]?.split('T')[0],
      year: arrTime[0],
      month: monthIndex,
    }
    return `${tempObjDate.date}/${tempObjDate.month}/${tempObjDate.year}`
  }
}

/**
 * @description Create date format in Indonesian date: example return ['Minggu', '18 November 2021']
 * @param {string} dateTimeString
 * @return {Array} [days, date, time]
 */
export const getDateTimeArrayIndo = (dateTimeString: string) => {
  const dateTime = new Date(dateTimeString)
  const day = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu']

  const days = `${day[dateTime.getDay()]}`
  const date = `${dateTime.getDate()} ${
    months[dateTime.getMonth()]
  } ${dateTime.getFullYear()}`
  const time = dateTime
    .toLocaleString('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    })
    .toLowerCase()
  return [days, date, time]
}

export const formatDate = (date: string) => {
  if (date !== undefined) {
    const dateRkhDay = new Date(date)
    let month = '' + (dateRkhDay.getMonth() + 1)
    let day = '' + dateRkhDay.getDate()
    const year = dateRkhDay.getFullYear()
    if (month.length < 2) {
      month = '0' + month
    }
    if (day.length < 2) {
      day = '0' + day
    }
    return [year, month, day].join('-')
  } else {
    return
  }
}

export const formatDateFromString = (params: any) => {
  const day = params.getDate() < 10 ? `0${params.getDate()}` : params.getDate()
  const month =
    params.getMonth() + 1 < 10
      ? `0${params.getMonth() + 1}`
      : `${params.getMonth() + 1}`
  const year = params.getFullYear()

  return `${year}-${month}-${day}`
}

export const formateDateFromStringWithDDMMYYY = (params: any): string => {
  const day = params.getDate() < 10 ? `0${params.getDate()}` : params.getDate()
  const month =
    params.getMonth() + 1 < 10
      ? `0${params.getMonth() + 1}`
      : `${params.getMonth() + 1}`
  const year = params.getFullYear()
  return `${day}-${month}-${year}`
}

export const dotFormat = (number: number) => {
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
export const monthList = [
  {
    id: '1',
    value: 'Januari',
    displayValue: 'Januari',
  },
  {
    id: '2',
    value: 'Februari',
    displayValue: 'Februari',
  },
  {
    id: '3',
    value: 'Maret',
    displayValue: 'Maret',
  },
  {
    id: '4',
    value: 'April',
    displayValue: 'April',
  },
  {
    id: '5',
    value: 'Mei',
    displayValue: 'Mei',
  },
  {
    id: '6',
    value: 'Juni',
    displayValue: 'Juni',
  },
  {
    id: '7',
    value: 'Juli',
    displayValue: 'Juli',
  },
  {
    id: '8',
    value: 'Agustus',
    displayValue: 'Agustus',
  },
  {
    id: '9',
    value: 'September',
    displayValue: 'September',
  },
  {
    id: '10',
    value: 'Oktober',
    displayValue: 'Oktober',
  },
  {
    id: '11',
    value: 'November',
    displayValue: 'November',
  },
  {
    id: '12',
    value: 'Desember',
    displayValue: 'Desember',
  },
]

export const sleep = (ms: number) => () =>
  new Promise((resolve) => setTimeout(() => resolve({}), ms))

export const filterStatus = (status: string | undefined) => {
  if (status !== undefined) {
    if (status?.toLowerCase() === 'open') {
      return true
    } else if (status?.toLowerCase() === 'close') {
      return false
    }
  }
  return false
}

export const monthListWithZero = [
  {
    id: '01',
    value: 'Januari',
    displayValue: 'Januari',
  },
  {
    id: '02',
    value: 'Februari',
    displayValue: 'Februari',
  },
  {
    id: '03',
    value: 'Maret',
    displayValue: 'Maret',
  },
  {
    id: '04',
    value: 'April',
    displayValue: 'April',
  },
  {
    id: '05',
    value: 'Mei',
    displayValue: 'Mei',
  },
  {
    id: '06',
    value: 'Juni',
    displayValue: 'Juni',
  },
  {
    id: '07',
    value: 'Juli',
    displayValue: 'Juli',
  },
  {
    id: '08',
    value: 'Agustus',
    displayValue: 'Agustus',
  },
  {
    id: '09',
    value: 'September',
    displayValue: 'September',
  },
  {
    id: '10',
    value: 'Oktober',
    displayValue: 'Oktober',
  },
  {
    id: '11',
    value: 'November',
    displayValue: 'November',
  },
  {
    id: '12',
    value: 'Desember',
    displayValue: 'Desember',
  },
]

/**
 * @description Create Max Date Now
 * @param null
 * @return {string} days/months/years
 */

export const getMaxDate = () => {
  const today = new Date()
  const month =
    today?.getMonth() < 10
      ? `0${today?.getMonth() + 1}`
      : `${today?.getMonth()}`
  const year = today?.getFullYear()
  const dateNow = today?.getDate()
  return `${dateNow}/${month}/${year}`
}

/**
 * @description Helper Function For Detect Offline and Online Status
 * @param null
 * @return {string} Online or Offline
 */

export const countMonthList = [
  {
    id: 'Perhitungan Upah Bulanan 1',
    label: 'Perhitungan Upah Bulanan 1',
    value: 'Perhitungan Upah Bulanan 1',
    displayValue: 'Perhitungan Upah Bulanan 1',
  },
  {
    id: 'Perhitungan Upah Bulanan 2',
    label: 'Perhitungan Upah Bulanan 2',
    value: 'Perhitungan Upah Bulanan 2',
    displayValue: 'Perhitungan Upah Bulanan 2',
  },
]
export const countBoronganList = [
  {
    id: 'Perhitungan Upah Borongan 1',
    label: 'Perhitungan Upah Borongan 1',
    value: 'Perhitungan Upah Borongan 1',
    displayValue: 'Perhitungan Upah Borongan 1',
  },
  {
    id: 'Perhitungan Upah Borongan 2',
    label: 'Perhitungan Upah Borongan 2',
    value: 'Perhitungan Upah Borongan 2',
    displayValue: 'Perhitungan Upah Borongan 2',
  },
]
