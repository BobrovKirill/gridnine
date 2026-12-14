function getPrice(ticket) {
  return Number(ticket.flight.price.total.amount)
}

function comparePriceAscending(firstTicket, secondTicket) {
  return getPrice(firstTicket) - getPrice(secondTicket)
}

function getTravelDuration(ticket) {
  return ticket.flight.legs.reduce((total, leg) => total + leg.duration, 0)
}

function sortFlights(flights, sort) {
  switch (sort) {
    case 'priceDesc':
      return flights.toSorted((first, second) => comparePriceAscending(second, first))
    case 'priceAsc':
      return flights.toSorted(comparePriceAscending)
    case 'bestTime':
      return flights.toSorted((first, second) => getTravelDuration(first) - getTravelDuration(second))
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
