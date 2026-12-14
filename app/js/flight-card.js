import { formatDate, formatDuration, formatTime, formatTransferCount } from './formatters.js'

function formatAirport(airport, city) {
  return city?.caption ? `${city.caption}, ${airport.caption}` : airport.caption
}

function renderLeg(leg, carrierLabel) {
  const { departureAirport, departureCity, departureDate } = leg.segments[0]
  const { arrivalAirport, arrivalCity, arrivalDate } = leg.segments.at(-1)

  return `<div class="ticket__body body-ticket">
          <div class="body-ticket__header">
            <div class="body-ticket__left-header">${formatAirport(departureAirport, departureCity)}<span>(${departureAirport.uid})</span></div>
            <div class="body-ticket__center-header">&rarr;</div>
            <div class="body-ticket__right-header">${formatAirport(arrivalAirport, arrivalCity)}<span>(${arrivalAirport.uid})</span></div>
          </div>
          <div class="body-ticket__times">
            <div class="body-ticket__left-times">${formatTime(departureDate)}<span>${formatDate(departureDate)}</span></div>
            <div class="body-ticket__center-times">${formatDuration(leg.duration)}</div>
            <div class="body-ticket__right-times">${formatTime(arrivalDate)}<span>${formatDate(arrivalDate)}</span></div>
          </div>
          <div class="body-ticket__transfer">${formatTransferCount(leg.segments.length - 1)}</div>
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
        ${renderLeg(outbound, carrierLabel)}
        <div class="ticket__line"> </div>
        ${renderLeg(inbound, carrierLabel)}
        <button class="ticket__btn">ВЫБРАТЬ</button>
      </div>
    `
}
