export function formatTime(data) {
  return data.substr(11, 5)
}

export function toSeconds(time, day = 0) {
  const [hoursStr, minsStr] = time.split(':')
  let hours = Number(hoursStr)
  let mins = Number(minsStr)
  let secs = 0
  hours += day * 24
  mins += hours * 60
  secs += mins * 60

  return secs
}

export function formatDuration(timeDep, timeArr, dayDep, dayArr) {
  const dayDifference = dayArr - dayDep
  const secsDep = toSeconds(timeDep)
  const secsArr = toSeconds(timeArr, dayDifference)
  const resultSecs = secsArr - secsDep

  const hours = Math.floor(resultSecs / 60 / 60)
  const mins = Math.floor(resultSecs / 60) - hours * 60

  return `${hours} ч ${mins} мин`
}
export function getDateParts(data) {
  const fullDate = data.substr(0, 10)
  const day = data.substr(8, 2)
  return [day, fullDate]
}

export function formatDate(data) {
  const days = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ']
  const mounts = {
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
  const [year, mount, day] = data.split('-')
  const date = new Date(year, mount, day)
  return `${mounts[String(mount)]}. ${days[date.getDay()]}`
}
