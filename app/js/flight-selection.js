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

function getPrice(ticket,) {
  return Number(ticket.flight.price.total.amount,)
}

function comparePrice(firstTicket, secondTicket,) {
  return getPrice(firstTicket,) > getPrice(secondTicket,) ? 1 : -1
}

function getLegTimeDifference(leg,) {
  const departure = backTime(leg.segments[0].departureDate,)
  const arrival = backTime(leg.segments.at(-1,).arrivalDate,)
  return Math.abs(toSeconds(arrival,) - toSeconds(departure,),)
}

function getTravelTime(ticket,) {
  const [outbound, inbound,] = ticket.flight.legs
  return getLegTimeDifference(outbound,) + getLegTimeDifference(inbound,)
}

function sortFlights(flights, sort,) {
  switch (sort) {
    case 'maxPrice':
      return flights.toSorted((first, second,) => -comparePrice(first, second,),)
    case 'minPrice':
      return flights.toSorted(comparePrice,)
    case 'bestTime':
      return flights.toSorted((first, second,) => getTravelTime(first,) > getTravelTime(second,) ? 1 : -1,)
    default:
      return flights
  }
}

function matchesTransfers(ticket, transfer,) {
  const [outbound, inbound,] = ticket.flight.legs
  const count = Number(transfer,)
  return outbound.segments.length - 1 === count || inbound.segments.length - 1 === count
}

function matchesPrice(ticket, afterPrice, beforePrice,) {
  const price = getPrice(ticket,)
  return (!afterPrice || price > Number(afterPrice,))
    && (!beforePrice || price < Number(beforePrice,))
}

export function selectFlights(flights, filters,) {
  const { sort, transfer, afterPrice, beforePrice, aircompany, } = filters
  return sortFlights(flights, sort,).filter(ticket =>
    (!transfer || matchesTransfers(ticket, transfer,))
    && matchesPrice(ticket, afterPrice, beforePrice,)
    && (!aircompany || ticket.flight.carrier.airlineCode === aircompany),
  )
}
