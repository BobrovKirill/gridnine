export function backTime(data,) {
  return data.substr(11, 5,)
}

export function toSeconds(time, day = 0,) {
  const [hoursStr, minsStr,] = time.split(':',)
  let hours = Number(hoursStr,)
  let mins = Number(minsStr,)
  let secs = 0
  hours += day * 24
  mins += hours * 60
  secs += mins * 60

  return secs
}

export function maxPriceSort(list,) {
  return list.sort((a, b,) =>
    Number(a.flight.price.total.amount,) > Number(b.flight.price.total.amount,)
      ? -1
      : 1,
  )
}
export function minPriceSort(list,) {
  return list.sort((a, b,) =>
    Number(a.flight.price.total.amount,) > Number(b.flight.price.total.amount,)
      ? 1
      : -1,
  )
}
export function bestTimeFlySort(list,) {
  return list.sort((a, b,) => {
    const aTimeDep = backTime(a.flight.legs[0].segments[0].departureDate,)
    const aTimeArr = backTime(
      a.flight.legs[0].segments[a.flight.legs[0].segments.length - 1]
        .arrivalDate,
    )
    const aTimeDepBack = backTime(a.flight.legs[1].segments[0].departureDate,)
    const aTimeArrBack = backTime(
      a.flight.legs[1].segments[a.flight.legs[1].segments.length - 1]
        .arrivalDate,
    )

    const bTimeDep = backTime(b.flight.legs[0].segments[0].departureDate,)
    const bTimeArr = backTime(
      b.flight.legs[0].segments[b.flight.legs[0].segments.length - 1]
        .arrivalDate,
    )
    const bTimeDepBack = backTime(b.flight.legs[1].segments[0].departureDate,)
    const bTimeArrBack = backTime(
      b.flight.legs[1].segments[b.flight.legs[1].segments.length - 1]
        .arrivalDate,
    )

    const aDiff = toSeconds(aTimeArr,) - toSeconds(aTimeDep,)
    const aDiffBack = toSeconds(aTimeArrBack,) - toSeconds(aTimeDepBack,)
    const bDiff = toSeconds(bTimeArr,) - toSeconds(bTimeDep,)
    const bDiffBack = toSeconds(bTimeArrBack,) - toSeconds(bTimeDepBack,)

    return Math.abs(aDiff,) + Math.abs(aDiffBack,)
      > Math.abs(bDiff,) + Math.abs(bDiffBack,)
      ? 1
      : -1
  },)
}
export function transferFilter(list, transfer,) {
  return list.filter(
    el =>
      el.flight.legs[0].segments.length - 1 === Number(transfer,)
      || el.flight.legs[1].segments.length - 1 === Number(transfer,),
  )
}
export function afterPriceFilter(list, afterPrice,) {
  return list.filter(
    el => Number(el.flight.price.total.amount,) > Number(afterPrice,),
  )
}
export function beforPriceFilter(list, beforePrice,) {
  return list.filter(
    el => Number(beforePrice,) > Number(el.flight.price.total.amount,),
  )
}

export function aircompanyFilter(list, aircompany,) {
  return list.filter(el => el.flight.carrier.airlineCode === aircompany,)
}
