import React from 'react';
import { useAuth } from '../context/AuthContext';
import { convertPrice, CURRENCY_SYMBOLS } from '../utils/currency';

/**
 * CurrencyPrice Component
 * 
 * Automatically handle currency conversion based on user preference.
 * Expects 'price' in USD (base storage currency).
 */
const CurrencyPrice = ({ price, priceUnit, className = '', style = {} }) => {
  const { user } = useAuth();
  
  // Default to LKR for non-logged in users as per initial system requirements
  const targetCurrency = user?.preferredCurrency || 'LKR';
  
  const { value, symbol } = convertPrice(price, targetCurrency);
  
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', ...style }}>
      <span style={{ fontSize: '0.8em', verticalAlign: 'middle', opacity: 0.8 }}>{symbol}</span>
      <span>{value}</span>
      {priceUnit && (
        <span style={{ fontSize: '0.65em', color: 'rgba(209, 250, 229, 0.9)', marginLeft: '4px', textTransform: 'lowercase' }}>
          /{priceUnit}
        </span>
      )}
    </span>
  );
};

export default CurrencyPrice;
