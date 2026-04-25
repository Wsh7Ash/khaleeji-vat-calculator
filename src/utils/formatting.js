/**
 * Number Formatting Utilities
 * Formats numbers for display purposes
 */

class FormattingUtils {
  constructor(options = {}) {
    this.options = {
      rounding: options.rounding || 'nearest',
      precision: options.precision || 2,
      thousandsSeparator: options.thousandsSeparator || ',',
      decimalSeparator: options.decimalSeparator || '.'
    };
  }

  formatNumber(number, precision = null) {
    const prec = precision !== null ? precision : this.options.precision;
    const rounded = this.round(number, prec);
    
    // Format with separators
    const parts = rounded.toFixed(prec).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, this.options.thousandsSeparator);
    
    return parts.join(this.options.decimalSeparator);
  }

  round(number, precision = null) {
    const prec = precision !== null ? precision : this.options.precision;
    const multiplier = Math.pow(10, prec);
    
    switch (this.options.rounding) {
      case 'up':
        return Math.ceil(number * multiplier) / multiplier;
      case 'down':
        return Math.floor(number * multiplier) / multiplier;
      case 'nearest':
      default:
        return Math.round(number * multiplier) / multiplier;
    }
  }

  formatPercentage(value, precision = 2) {
    const percentage = value * 100;
    return this.formatNumber(percentage, precision) + '%';
  }

  formatMoney(amount, currency, options = {}) {
    const formatted = this.formatNumber(amount, options.precision);
    const currencyUtils = new (require('./currency').CurrencyUtils)();
    const currencyInfo = currencyUtils.getCurrencyInfo(currency);
    
    if (currencyInfo && options.displaySymbol !== false) {
      return `${currencyInfo.symbol} ${formatted}`;
    }
    
    return formatted;
  }
}

export { FormattingUtils };
