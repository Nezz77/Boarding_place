export const EXCHANGE_RATES = {
  USD: 1,
  LKR: 304.5,
  GBP: 0.79,
  EUR: 0.92,
};

export const CURRENCY_SYMBOLS = {
  USD: '$',
  LKR: 'Rs.',
  GBP: '£',
  EUR: '€',
};

/**
 * Converts a USD amount to a target currency.
 * @param {number} usdAmount 
 * @param {string} targetCurrency 
 * @returns {object} { value: number, symbol: string }
 */
export const convertPrice = (usdAmount, targetCurrency = 'USD') => {
  const rate = EXCHANGE_RATES[targetCurrency] || 1;
  const rawValue = usdAmount * rate;
  const symbol = CURRENCY_SYMBOLS[targetCurrency] || '$';
  
  // Format based on currency type
  let formattedValue;
  if (targetCurrency === 'LKR') {
    formattedValue = Math.round(rawValue).toLocaleString();
  } else {
    formattedValue = rawValue.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  return {
    value: formattedValue,
    symbol: symbol,
  };
};
