export const rs = n => 'Rs. ' + Number(n).toLocaleString('en-PK')
export const cost = p => p.sale_price || p.price
