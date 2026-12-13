import { fetchFlights } from './api.js'
import { renderFlightCard } from './flight-card.js'
import { selectFlights } from './flight-selection.js'
import { readFlightFilters } from './form.js'

window.onload = async function () {
  const form = document.querySelector('.header__form')
  const flights = await fetchFlights()

  addTickets(flights)

  document.addEventListener('click', (e) => {
    const target = e.target
    if (target.classList.contains('tickets__btn')) {
      document.querySelector('.tickets__btn').classList.add('click')
      renderTickets()
    }
  })

  form.addEventListener('input', renderTickets)

  function renderTickets() {
    const filters = readFlightFilters(form)
    addTickets(selectFlights(flights, filters), true)
  }

  function addTickets(filightsList, shouldReplaceCards) {
    let ticketsListLength
      = document.querySelectorAll('.tickets__ticket').length
    if (ticketsListLength > 1) {
      delAllCards(document.querySelectorAll('.tickets__ticket'))
    } else if (ticketsListLength === 0) {
      ticketsListLength += 2
    }

    if (document.querySelector('.tickets__btn').classList.contains('click')) {
      ticketsListLength += 2
      document.querySelector('.tickets__btn').classList.remove('click')
    }

    if (shouldReplaceCards) {
      delAllCards(document.querySelectorAll('.tickets__ticket'))
      renderCards(
        filightsList.filter(
          el => filightsList.indexOf(el) < ticketsListLength,
        ),
      )
    } else {
      renderCards(
        filightsList.filter(
          el => filightsList.indexOf(el) < ticketsListLength,
        ),
      )
    }
  }

  function renderCards(flights) {
    const tickets = document.querySelector('.tickets__list')
    flights.forEach(ticket => tickets.insertAdjacentHTML('beforeend', renderFlightCard(ticket)))
  }

  function delAllCards(cardsList) {
    return cardsList.forEach(el => el.remove())
  }
}
