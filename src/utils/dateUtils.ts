/**
 * Date utility functions for booking calculations
 * These are pure functions that can be easily unit tested
 */

/**
 * Calculate number of nights between two dates
 */
export function calculateNights(checkIn: string, checkOut: string): number {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  return Math.ceil(
    (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24),
  );
}

/**
 * Calculate total price based on nights and price per night
 */
export function calculateTotalPrice(
  nights: number,
  pricePerNight: number,
): number {
  return nights * pricePerNight;
}

/**
 * Check if a date falls within a range (inclusive start, exclusive end)
 */
export function isDateInRange(
  date: string,
  rangeStart: string,
  rangeEnd: string,
): boolean {
  const d = new Date(date);
  const start = new Date(rangeStart);
  const end = new Date(rangeEnd);
  return d >= start && d < end;
}

/**
 * Check if two date ranges overlap
 * Returns true if there is any overlap between the ranges
 */
export function doDateRangesOverlap(
  range1Start: string,
  range1End: string,
  range2Start: string,
  range2End: string,
): boolean {
  const start1 = new Date(range1Start);
  const end1 = new Date(range1End);
  const start2 = new Date(range2Start);
  const end2 = new Date(range2End);
  return start1 < end2 && end1 > start2;
}

/**
 * Check if any blocked date falls within the requested range
 */
export function hasBlockedDateInRange(
  blockedDates: string[],
  rangeStart: string,
  rangeEnd: string,
): boolean {
  return blockedDates.some((blockedDate) =>
    isDateInRange(blockedDate, rangeStart, rangeEnd),
  );
}
