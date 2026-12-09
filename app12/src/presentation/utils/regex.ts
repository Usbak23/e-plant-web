import * as _ from 'lodash'

export const email = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
export const nip = /^([0-9]{8,20})/i;
// https://stackoverflow.com/questions/44670612/regex-for-indonesian-phone-number
export const phoneIndonesia = /^(^\+62|62|^08)(\d{1,4}-?){2}\d{3,4}$/g;

// https://regex101.com/r/ivPEZH/1  try at here 
export const indonesianPhoneCelularOffice = /^(?:\+62|62|\(0\d{2,3}\)|0)(\d{2,3})?\)?[.-]?\d{2,4}[.-]?\d{2,4}[.-]?\d{2,4}/gm
// it's bugs for +++  /(\()?(\+62|62|0)(\d{2,3})?\)?[.-]?\d{2,4}[.-]?\d{2,4}[.-]?\d{2,4}/g;


export const cellurPhoneIndonesia = /\(?(?:\+62|62|0)(?:\d{2,3})?\)?[-]?\d{2,4}[-]?\d{2,4}[-]?\d{2,4}/gm;


// Year Regex 1900 - 2099
export const yearRegex = /^(19|20)\d{2}$/

// Only Numbers Positive
// /^\d+$/mg;
export const positiveNumberRegex = /^[+-]?\d*(?:[.,]\d*)?$/;


export const yearRegexBetween = (start: number, end: number) => {
  const [a, b, c, d] = start.toString()
  const [a1, b1, c1, d1] = [a, b, c, d].map(x => _.parseInt(x))
  const [w, x, y, z] = end.toString()
  const [w1, x1, y1, z1] = [w, x, y, z].map(x => _.parseInt(x))
  const firstDigit = [a1, w1]
  const secondDigit = [b1, x1]
  const thirdDigit = [c1, y1]
  const fourthDigit = [d1, z1]
  return new RegExp(`^[${_.min(firstDigit)}-${_.max(firstDigit)}]{1}[${_.min(secondDigit)}-${_.max(secondDigit)}]{1}[${_.min(thirdDigit)}-${_.max(thirdDigit)}]{1}[${_.min(fourthDigit)}-${_.max(fourthDigit)}]{1}`)
}