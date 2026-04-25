/**
 * Currency Utilities
 * Currency conversion and formatting utilities
 */

class CurrencyUtils {
  constructor() {
    this.currencies = {
      'SAR': { symbol: 'ر.س', locale: 'ar-SA', name: 'Saudi Riyal' },
      'AED': { symbol: 'د.إ', locale: 'ar-AE', name: 'UAE Dirham' },
      'OMR': { symbol: 'ر.ع.', locale: 'ar-OM', name: 'Omani Rial' },
      'BHD': { symbol: 'د.ب.', locale: 'ar-BH', name: 'Bahraini Dinar' },
      'QAR': { symbol: 'ر.ق.', locale: 'ar-QA', name: 'Qatari Riyal' },
      'KWD': { symbol: 'د.ك.', locale: 'ar-KW', name: 'Kuwaiti Dinar' }
    };
    
    this.exchangeRates = {
      'SAR': 1.0,
      'AED': 1.0,
      'OMR': 0.103,
      'BHD': 0.106,
      'QAR': 1.0,
      'KWD': 0.08
    };
  }

  format(amount, currency, options = {}) {
    const config = this.currencies[currency] || this.currencies['SAR'];
    
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: options.precision || 2,
      maximumFractionDigits: options.precision || 2
    }).format(amount);
  }

  convert(amount, fromCurrency, toCurrency) {
    const fromRate = this.exchangeRates[fromCurrency] || 1.0;
    const toRate = this.exchangeRates[toCurrency] || 1.0;
    
    const inSAR = amount / fromRate;
    return inSAR * toRate;
  }

  getCurrencyInfo(currency) {
    return this.currencies[currency] || null;
  }

  getCountryCurrency(countryCode) {
    const countryMap = {
      'SA': 'SAR',
      'AE': 'AED',
      'OM': 'OMR',
      'BH': 'BHD',
      'QA': 'QAR',
      'KW': 'KWD'
    };
    return countryMap[countryCode] || 'SAR';
  }
}

export { CurrencyUtils };
