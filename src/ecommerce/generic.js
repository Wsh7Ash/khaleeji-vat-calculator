/**
 * Generic E-commerce Integration
 * Generic VAT calculator for any e-commerce platform
 */

import { VATCalculator } from '../vat/calculator';

class GenericEcommerceVAT {
  constructor(country, options = {}) {
    this.vatCalc = new VATCalculator(country, options);
    this.country = country;
    this.options = options;
  }

  calculateCart(items) {
    const subtotal = items.reduce((sum, item) => sum + item.price, 0);
    const exempt = items.some(item => item.exempt);
    
    const taxResult = this.vatCalc.calculate(subtotal, { exempt });
    
    return {
      items: items,
      subtotal: subtotal,
      tax: taxResult.vat,
      total: taxResult.total,
      taxRate: taxResult.rate,
      currency: taxResult.currency
    };
  }

  calculateItem(item) {
    const taxResult = this.vatCalc.calculate(item.price, {
      exempt: item.exempt || false,
      category: item.category || 'standard'
    });
    
    return {
      ...item,
      tax: taxResult.vat,
      total: taxResult.total,
      taxRate: taxResult.rate
    };
  }

  reverseCalculate(total, options = {}) {
    return this.vatCalc.reverseCalculate(total, options);
  }

  formatCurrency(amount) {
    return this.vatCalc.formatCurrency(amount);
  }
}

export { GenericEcommerceVAT };
