export function formatTime(dateTime) {
  return dateTime.slice(11, 16)
}

export function toSeconds(time, dayOffset = 0) {
  const [hours, minutes] = time.split(':').map(Number)
  return ((hours + dayOffset * 24) * 60 + minutes) * 60
}

export function formatDuration(departureTime, arrivalTime, departureDay, arrivalDay) {
  const dayOffset = arrivalDay - departureDay
  const departureSeconds = toSeconds(departureTime)
  const arrivalSeconds = toSeconds(arrivalTime, dayOffset)
  const durationMinutes = Math.floor((arrivalSeconds - departureSeconds) / 60)
  const hours = Math.floor(durationMinutes / 60)
  const minutes = durationMinutes - hours * 60

  return `${hours} ч ${minutes} мин`
}

export function getDateParts(dateTime) {
  const fullDate = dateTime.slice(0, 10)
  const day = dateTime.slice(8, 10)
  return [day, fullDate]
}

export function formatDate(date) {
  const weekdays = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ']
  const monthLabels = {
    '01': 'янв',
    '02': 'фев',
    '03': 'мрт',
    '04': 'апр',
    '05': 'май',
    '06': 'июн',
    '07': 'июл',
    '08': 'авг',
    '09': 'сен',
    '10': 'окт',
    '11': 'ноя',
    '12': 'дек',
  }
  const [year, month, day] = date.split('-')
  const weekday = new Date(year, month, day).getDay()
  return `${monthLabels[month]}. ${weekdays[weekday]}`
}
