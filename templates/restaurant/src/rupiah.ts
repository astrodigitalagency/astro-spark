/** 1.240 */
export const dots = (amount: number) => String(amount).replace(/\B(?=(\d{3})+$)/g, '.');
/** Rp 185.000 */
export const rupiah = (amount: number) => `Rp ${dots(amount)}`;
