// Kenyan Monthly Rental Income (MRI) tax, Finance Act 2023. These change with
// each Finance Act, so they move to organisation settings once settings exist.

/** Share of gross residential rent received. */
export const MRI_RATE = 0.075

/** MRI applies when a year's gross residential rent falls inside this band, whole shillings. */
export const MRI_BAND = { min: 288_000, max: 15_000_000 }

/** Returns are filed and paid on iTax by this day of the following month. */
export const MRI_DUE_DAY = 20
