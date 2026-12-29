// The front cover occupies the right side. Even pages sit on the left.
export function bookSpread(page: number, count: number, single: boolean) {
  const start = single || page === 1 ? page : page - page % 2
  const end = single || start === 1 ? start : Math.min(start + 1, count)
  return {
    start, end,
    previous: start > 1 ? start - 1 : 0,
    next: end < count ? end + 1 : 0,
    pages: start === end ? [start] : [start, end],
  }
}
