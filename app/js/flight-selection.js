import { formatTime, toSeconds } from './formatters.js'

function getPrice(ticket) {
  return Number(ticket.flight.price.total.amount)
}

function comparePriceAscending(firstTicket, secondTicket) {
  return getPrice(firstTicket) > getPrice(secondTicket) ? 1 : -1
}

function getLegTimeDifferenceInSeconds(leg) {
  const departure = formatTime(leg.segments[0].departureDate)
  const arrival = formatTime(leg.segments.at(-1).arrivalDate)
  return Math.abs(toSeconds(arrival) - toSeconds(departure))
}

function getTravelTimeInSeconds(ticket) {
  const [outbound, inbound] = ticket.flight.legs
  return getLegTimeDifferenceInSeconds(outbound) + getLegTimeDifferenceInSeconds(inbound)
}

function sortFlights(flights, sort) {
  switch (sort) {
    case 'maxPrice':
      return flights.toSorted((first, second) => -comparePriceAscending(first, second))
    case 'minPrice':
      return flights.toSorted(comparePriceAscending)
    case 'bestTime':
      return flights.toSorted((first, second) => getTravelTimeInSeconds(first) > getTravelTimeInSeconds(second) ? 1 : -1)
    default:
      return flights
  }
}

function matchesTransfers(ticket, transferCount) {
  const [outbound, inbound] = ticket.flight.legs
  const count = Number(transferCount)
  return outbound.segments.length - 1 === count || inbound.segments.length - 1 === count
}

function matchesPrice(ticket, minPrice, maxPrice) {
  const price = getPrice(ticket)
  return (!minPrice || price > Number(minPrice))
    && (!maxPrice || price < Number(maxPrice))
}

export function selectFlights(flights, filters) {
  const {
    sort,
    transfer: transferCount,
    afterPrice: minPrice,
    beforePrice: maxPrice,
    aircompany: airlineCode,
  } = filters

  return sortFlights(flights, sort).filter(ticket =>
    (!transferCount || matchesTransfers(ticket, transferCount))
    && matchesPrice(ticket, minPrice, maxPrice)
    && (!airlineCode || ticket.flight.carrier.airlineCode === airlineCode),
  )
}
