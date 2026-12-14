const transferPluralRules = new Intl.PluralRules('ru')

export function formatTime(dateTime) {
  return dateTime.slice(11, 16)
}

export function formatDuration(durationMinutes) {
  const hours = Math.floor(durationMinutes / 60)
  const minutes = durationMinutes % 60
  return `${hours} ч ${minutes} мин`
}

export function formatDate(dateTime) {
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
  const date = dateTime.slice(0, 10)
  const [, month, day] = date.split('-')
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
  return `${day} ${monthLabels[month]}. ${weekdays[weekday]}`
}

export function formatTransferCount(count) {
  if (count === 0) {
    return 'без пересадок'
  }

  const labels = {
    one: 'пересадка',
    few: 'пересадки',
    many: 'пересадок',
    other: 'пересадки',
  }
  return `${count} ${labels[transferPluralRules.select(count)]}`
}
