/** Workforce Optimization filter options (from the product's dropdown specs). */

export const LOCATIONS = ['All Locations', 'ADMX', 'US', 'USI', 'Empty']

/** Market Offering Solutions (OP), without the "all" entry. */
export const OP_NAMES = ['AI & Engineering', 'Core team', 'Customer', 'Cyber', 'Enterprise Performance', 'Finance Transformation']

/** Dashboard header OP filter. */
export const ALL_OPS = 'All OPs'
export const OP_OPTIONS = [ALL_OPS, ...OP_NAMES]

/** OP filters inside the Pursuit Statistics sections. */
export const ALL_OFFERINGS = 'All Market Offering Solutions (OP)'
export const OFFERINGS = [ALL_OFFERINGS, ...OP_NAMES]
