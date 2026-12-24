/** "1 adres" or "10 adressen". */
export const formatNumAddresses = (count: number) =>
  count === 1 ? "1 adres" : `${count} adressen`
