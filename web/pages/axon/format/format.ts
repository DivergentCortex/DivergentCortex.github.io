/** Display formatting only: digit grouping for a served count. Nothing here calculates. */
const COUNT = new Intl.NumberFormat('en-US')

export const FORMAT = {
  count: (value: number): string => COUNT.format(value),
  percent: (value: number): string => `${value}%`,
}
