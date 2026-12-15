export async function fetchFlights() {
  const response = await fetch('../json/flights.json')
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} при загрузке билетов`)
  }

  const data = await response.json()
  const flights = data?.result?.flights
  if (!Array.isArray(flights)) {
    throw new TypeError('В ответе нет массива result.flights')
  }

  return flights
}
