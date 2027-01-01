import {views} from './fixtures.js'

export function inspectionWidths(widths = views) {
  if (!Array.isArray(widths) || widths.length < 1 || widths.length > 5 ||
      !widths.every(w => Number.isInteger(w) && w >= 320 && w <= 2560) ||
      new Set(widths).size !== widths.length) {
    throw new Error('Enter 1 to 5 different whole widths from 320 to 2560 px, separated by commas.')
  }
  return [...widths]
}
