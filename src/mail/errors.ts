export class MailError extends Error {
  readonly statusCode: number

  constructor(message: string, statusCode = 400) {
    super(message)
    this.name = 'MailError'
    this.statusCode = statusCode
  }
}
