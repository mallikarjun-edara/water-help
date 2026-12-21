// Order lifecycle statuses shared by the admin dashboard and the API.
export const STATUS_OPTIONS = [
  "Quote Requested",
  "Contacted",
  "Confirmed",
  "Delivered",
  "Cancelled",
];

export const DEFAULT_STATUS = "Quote Requested";

export function isValidStatus(status) {
  return STATUS_OPTIONS.includes(status);
}
