import { formatTime, toSeconds } from './formatters.js'

function getPrice(ticket) {
  return Number(ticket.flight.price.total.amount)
}

function comparePriceAscending(firstTicket, secondTicket) {
  return getPrice(firstTicket) - getPrice(secondTicket)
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
    case 'priceDesc':
      return flights.toSorted((first, second) => comparePriceAscending(second, first))
    case 'priceAsc':
      return flights.toSorted(comparePriceAscending)
    case 'bestTime':
      return flights.toSorted((first, second) => getTravelTimeInSeconds(first) > getTravelTimeInSeconds(second) ? 1 : -1)
    default:
      return flights
  }
}

function matchesTransfers(ticket, transferCounts) {
  return ticket.flight.legs.some(leg => transferCounts.includes(leg.segments.length - 1))
}

function matchesPrice(ticket, minPrice, maxPrice) {
  const price = getPrice(ticket)
  return (!minPrice || price > Number(minPrice))
    && (!maxPrice || price < Number(maxPrice))
}

export function selectFlights(flights, filters) {
  const {
    sort,
    transferCounts = [],
    afterPrice: minPrice,
    beforePrice: maxPrice,
    airlineCodes = [],
  } = filters

  return sortFlights(flights, sort).filter(ticket =>
    (transferCounts.length === 0 || matchesTransfers(ticket, transferCounts))
    && matchesPrice(ticket, minPrice, maxPrice)
    && (airlineCodes.length === 0 || airlineCodes.includes(ticket.flight.carrier.airlineCode)),
  )
}
