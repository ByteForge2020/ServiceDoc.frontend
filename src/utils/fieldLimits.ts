/**
 * The most characters a text input takes: the size of its column on the server, which refuses a longer value
 * (`FieldLimits` in General.Core). The inputs stop typing and cut a paste at these.
 */
export const FIELD_LIMITS = {
  personName: 100,
  email: 256,
  phone: 50,
  vin: 17,
  licensePlate: 20,
  orderNotes: 4000,
  estimateItemName: 500,
  rejectionReason: 500,
  sparePartName: 500,
  sparePartNumber: 100,
  shopName: 200,
  address: 500,
  /** A name in the work catalog, a reason of a visit, a job description. */
  catalogName: 200,
  brandName: 100,
  modelName: 100,
  /** A DNS label: the shop's subdomain is a part of its address. */
  subdomain: 63,
  /** The server's cap, so that hashing a password never gets megabytes. */
  password: 128,
  /** What is typed into a search box: more than any name or number it can match. */
  search: 100,
  /** A visit's mileage reading in digits (the server takes up to 9 999 999). */
  mileageDigits: 7,
} as const
