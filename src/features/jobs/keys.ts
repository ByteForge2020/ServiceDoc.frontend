// Kept apart from the queries files so that the jobs queries and the bookings queries can invalidate each other's data
// without importing each other.
export const jobsKeys = {
  all: ['jobs'] as const,
  range: (from: string, to: string) => ['jobs', from, to] as const,
}

export const serviceBayBookingKeys = {
  all: ['serviceBayBookings'] as const,
  range: (from: string, to: string) => ['serviceBayBookings', from, to] as const,
}
