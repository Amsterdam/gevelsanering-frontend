/** A response of the API that is not a success. */
export class ApiError extends Error {
  status: number

  constructor(status: number) {
    super(`Gegevens ophalen mislukt (${status}).`)
    this.name = "ApiError"
    this.status = status
  }
}
