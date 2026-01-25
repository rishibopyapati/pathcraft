import { format, parse, addDays, isValid, isBefore, isToday } from 'date-fns'

export const formatDate = (date, formatStr = 'yyyy-MM-dd') => {
  if (!date) return ''
  const dateObj = date instanceof Date ? date : parse(date, 'yyyy-MM-dd', new Date())
  return isValid(dateObj) ? format(dateObj, formatStr) : ''
}

export const parseDate = (dateString) => {
  const parsed = parse(dateString, 'yyyy-MM-dd', new Date())
  return isValid(parsed) ? parsed : null
}

export const isValidDate = (date) => {
  if (!date) return false
  const dateObj = date instanceof Date ? date : parseDate(date)
  return isValid(dateObj)
}

export const isFutureDate = (date) => {
  const dateObj = date instanceof Date ? date : parseDate(date)
  if (!isValid(dateObj)) return false
  return !isBefore(dateObj, new Date()) || isToday(dateObj)
}

export const calculateEndDate = (startDate, days) => {
  const start = startDate instanceof Date ? startDate : parseDate(startDate)
  if (!isValid(start) || !days || days < 1) return null
  return addDays(start, days - 1)
}

export const getDateRange = (startDate, days) => {
  const start = startDate instanceof Date ? startDate : parseDate(startDate)
  const end = calculateEndDate(start, days)
  
  if (!start || !end) return null
  
  return {
    startDate: format(start, 'yyyy-MM-dd'),
    endDate: format(end, 'yyyy-MM-dd'),
  }
}
