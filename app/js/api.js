export async function fetchFlights() {
  const response = await fetch('../json/flights.json',)
  const data = await response.json()
  return data.result.flights
}
