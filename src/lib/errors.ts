/** The server could not be reached, so trying again may succeed. */
export class NetworkError extends Error {
  override readonly name = 'NetworkError'

  constructor() {
    super('The server could not be reached')
  }
}
