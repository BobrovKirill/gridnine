import { formatDate, formatDuration, formatTime, getDateParts } from './formatters.js'

function renderLeg(leg, carrierLabel, direction) {
  const firstSegment = leg.segments[0]
  const lastSegment = leg.segments.at(-1)
  const { departureAirport, departureCity, departureDate, arrivalAirport, arrivalCity } = firstSegment
  const { arrivalDate } = lastSegment
  const departureTime = formatTime(departureDate)
  const arrivalTime = formatTime(arrivalDate)
  const [departureDay, fullDepartureDate] = getDateParts(departureDate)
  const [arrivalDay, fullArrivalDate] = getDateParts(arrivalDate)
  const duration = formatDuration(departureTime, arrivalTime, departureDay, arrivalDay)
  const transfers = leg.segments.length - 1
  const isOutbound = direction === 'outbound'
  const transferLabel = isOutbound ? `${transfers} пересадка` : `${transfers || 'без'} пересадок`
  const departureDayLabel = isOutbound ? arrivalDay : departureDay
  const arrivalDayLabel = isOutbound ? departureDay : arrivalDay

  return `<div class="ticket__body body-ticket">
          <div class="body-ticket__header">
            <div class="body-ticket__left-header">${departureCity.caption}, ${departureAirport.caption}<span>(${departureAirport.uid})</span></div>
            <div class="body-ticket__center-header">&rarr;</div>
            <div class="body-ticket__right-header">${arrivalCity.caption}, ${arrivalAirport.caption}<span>(${arrivalAirport.uid})</span></div>
          </div>
          <div class="body-ticket__times">
            <div class="body-ticket__left-times">${departureTime}<span>${departureDayLabel} ${formatDate(fullDepartureDate)}</span></div>
            <div class="body-ticket__center-times">${duration}</div>
            <div class="body-ticket__right-times">${arrivalTime}<span>${arrivalDayLabel} ${formatDate(fullArrivalDate)}</span></div>
          </div>
          <div class="body-ticket__transfer">${transferLabel}</div>
          <div class="body-ticket__footer">Рейс выполняет: ${carrierLabel}</div>
        </div>`
}

export function renderFlightCard(ticket) {
  const { carrier, legs, price } = ticket.flight
  const [outbound, inbound] = legs
  const carrierLabel = `${carrier.airlineCode} ${carrier.caption}`

  return `
      <div class="tickets__ticket ticket">
        <div class="ticket__header header-ticket">
          <div class="header-ticket__logo"> <img src="/images/${carrier.airlineCode}.svg" alt="logo"></div>
          <div class="header-ticket__body">
            <div class="header-ticket__price">${price.total.amount} &#8381</div>
            <div class="header-ticket__text">Стоимость для одного взрослого пассажира</div>
          </div>
        </div>
        ${renderLeg(outbound, carrierLabel, 'outbound')}
        <div class="ticket__line"> </div>
        ${renderLeg(inbound, carrierLabel, 'inbound')}
        <button class="ticket__btn">ВЫБРАТЬ</button>
      </div>
    `
}
