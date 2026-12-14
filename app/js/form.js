export function readFlightFilters(form) {
  const fields = new FormData(form)

  return {
    sort: fields.get('sort'),
    afterPrice: fields.get('afterPrice'),
    beforePrice: fields.get('beforePrice'),
    transferCounts: fields.getAll('transfer').map(Number),
    airlineCodes: fields.getAll('aircompany'),
  }
}
