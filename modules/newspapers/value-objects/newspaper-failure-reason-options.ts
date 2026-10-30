export enum NewspaperFailureReasonOptions {
  outside_reservation_window = "newspaper.is.within.reservation.window",
  missing_delivery_email = "newspaper.delivery.email.is.set",
  no_readable_articles = "newspaper.has.readable.articles",
  unspecified = "newspaper.failed",
}
