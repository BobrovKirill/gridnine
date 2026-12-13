export function readFlightFilters(form,) {
  return Object.fromEntries(new FormData(form,),)
}
