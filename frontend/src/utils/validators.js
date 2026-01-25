import { isValidDate, isFutureDate } from './dateHelpers'

export const validateTopic = (topic) => {
  if (!topic || typeof topic !== 'string') {
    return 'Topic is required'
  }
  if (topic.trim().length < 3) {
    return 'Topic must be at least 3 characters long'
  }
  if (topic.length > 100) {
    return 'Topic must not exceed 100 characters'
  }
  return null
}

export const validateDays = (days) => {
  if (!days) {
    return 'Number of days is required'
  }
  const numDays = parseInt(days, 10)
  if (isNaN(numDays)) {
    return 'Days must be a valid number'
  }
  if (numDays < 1) {
    return 'Days must be at least 1'
  }
  if (numDays > 365) {
    return 'Days must not exceed 365'
  }
  return null
}

export const validateStartDate = (date) => {
  if (!date) {
    return 'Start date is required'
  }
  if (!isValidDate(date)) {
    return 'Start date must be a valid date (yyyy-MM-dd)'
  }
  if (!isFutureDate(date)) {
    return 'Start date must be today or in the future'
  }
  return null
}

export const validateForm = (data) => {
  const errors = {}
  
  const topicError = validateTopic(data.topic)
  if (topicError) errors.topic = topicError
  
  const daysError = validateDays(data.days)
  if (daysError) errors.days = daysError
  
  const dateError = validateStartDate(data.startDate)
  if (dateError) errors.startDate = dateError
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
