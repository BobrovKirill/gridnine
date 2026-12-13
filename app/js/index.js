import { fetchFlights } from './api.js'
import { renderFlightCard } from './flight-card.js'
import { selectFlights } from './flight-selection.js'
import { readFlightFilters } from './form.js'

const PAGE_SIZE = 2

window.onload = async function () {
  const form = document.querySelector('.header__form')
  const ticketsList = document.querySelector('.tickets__list')
  const showMoreButton = document.querySelector('.tickets__btn')
  const flights = await fetchFlights()
  let selectedFlights = flights
  let visibleCount = 0

  showMore()

  showMoreButton.addEventListener('click', showMore)
  form.addEventListener('input', updateTickets)

  function showMore() {
    const nextFlights = selectedFlights.slice(visibleCount, visibleCount + PAGE_SIZE)
    if (nextFlights.length === 0) {
      return
    }

    ticketsList.insertAdjacentHTML('beforeend', renderCards(nextFlights))
    visibleCount += nextFlights.length
  }

  function updateTickets() {
    const filters = readFlightFilters(form)
    const matchingFlights = selectFlights(flights, filters)
    const visibleFlights = matchingFlights.slice(0, visibleCount || PAGE_SIZE)

    ticketsList.innerHTML = renderCards(visibleFlights)
    selectedFlights = matchingFlights
    visibleCount = visibleFlights.length
  }
}

function renderCards(flights) {
  return flights.map(renderFlightCard).join('')
}
