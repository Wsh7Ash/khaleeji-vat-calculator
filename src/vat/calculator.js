/**
 * VAT Calculator for Gulf countries
 * 
 * This module provides comprehensive VAT calculation functionality
 * for all GCC countries with support for special economic zones,
 * exemptions, and reverse charge mechanisms.
 */

import Decimal from 'decimal.js';
import { VAT_RATES } from './rates.js';
import { EXEMPTIONS } from './exemptions.js';
import { SPECIAL_ZONES } from './special-zones.js';
import { validateAmount, validateCountry } from '../utils/validation.js';
import { formatCurrency } from '../utils/formatting.js';

/**
 * VAT Calculator class
 */
export class VATCalculator {
  /**
   * Create a VAT Calculator instance
   * @param {string} country - ISO country code (SA, AE, OM, BH, QA)
   * @param {object} options - Configuration options
   */
  constructor(country, options = {}) {
    validateCountry(country);
    
    this.country = country;
    this.options = {
      rounding: 'nearest',
      precision: 2,
      includeExempt: true,
      reverseCharge: false,
      ...options
    };
    
    this.setupDecimal();
  }

  /**
   * Configure Decimal.js settings
   */
  setupDecimal() {
    Decimal.set({
      rounding: this.getRoundingMode(),
      precision: this.options.precision + 10 // Extra precision for calculations
    });
  }

  /**
   * Get rounding mode for Decimal.js
   * @returns {number} Decimal.js rounding mode
   */
  getRoundingMode() {
    const roundingModes = {
      up: Decimal.ROUND_UP,
      down: Decimal.ROUND_DOWN,
      nearest: Decimal.ROUND_HALF_UP
    };
    return roundingModes[this.options.rounding] || Decimal.ROUND_HALF_UP;
  }

  /**
   * Calculate VAT for a given amount
   * @param {number} amount - Amount to calculate VAT on
   * @param {object} options - Calculation options
   * @returns {object} Calculation result
   */
  calculate(amount, options = {}) {
    validateAmount(amount);
    
    const opts = { ...this.options, ...options };
    const decimalAmount = new Decimal(amount);
    
    // Get applicable rate
    const rate = this.getRate(this.country, opts.specialZone);
    
    // Check for exemptions
    const isExempt = opts.exempt || this.isExempt(opts.category, this.country);
    
    // Apply reverse charge if applicable
    const applyReverseCharge = opts.reverseCharge && !isExempt;
    
    let taxableAmount = decimalAmount;
    let exemptAmount = new Decimal(0);
    
    if (isExempt) {
      exemptAmount = decimalAmount;
      taxableAmount = new Decimal(0);
    }
    
    // Calculate VAT
    const vatAmount = taxableAmount.mul(rate);
    const totalAmount = applyReverseCharge ? decimalAmount : decimalAmount.add(vatAmount);
    
    // Apply rounding
    const roundedVAT = this.round(vatAmount);
    const roundedTotal = this.round(totalAmount);
    const roundedTaxable = this.round(taxableAmount);
    const roundedExempt = this.round(exemptAmount);
    
    return {
      amount: roundedTaxable.toNumber(),
      vat: roundedVAT.toNumber(),
      total: roundedTotal.toNumber(),
      rate: rate,
      country: this.country,
      currency: this.getCurrency(),
      exempt: isExempt,
      reverseCharge: applyReverseCharge,
      specialZone: opts.specialZone || null,
      category: opts.category || 'standard',
      breakdown: {
        taxable: roundedTaxable.toNumber(),
        exempt: roundedExempt.toNumber(),
        rate: rate,
        calculation: {
          amount: amount,
          rate: rate,
          vat: roundedVAT.toNumber(),
          total: roundedTotal.toNumber()
        }
      }
    };
  }

  /**
   * Calculate original amount from total including VAT
   * @param {number} total - Total amount including VAT
   * @param {object} options - Calculation options
   * @returns {object} Reverse calculation result
   */
  reverseCalculate(total, options = {}) {
    validateAmount(total);
    
    const opts = { ...this.options, ...options };
    const rate = this.getRate(this.country, opts.specialZone);
    
    if (rate === 0) {
      return {
        amount: total,
        vat: 0,
        total: total,
        rate: 0,
        country: this.country,
        currency: this.getCurrency(),
        exempt: true,
        breakdown: {
          taxable: total,
          exempt: 0,
          rate: 0
        }
      };
    }
    
    const decimalTotal = new Decimal(total);
    const divisor = new Decimal(1).plus(rate);
    const originalAmount = decimalTotal.div(divisor);
    const vatAmount = decimalTotal.minus(originalAmount);
    
    return {
      amount: this.round(originalAmount).toNumber(),
      vat: this.round(vatAmount).toNumber(),
      total: total,
      rate: rate,
      country: this.country,
      currency: this.getCurrency(),
      breakdown: {
        taxable: this.round(originalAmount).toNumber(),
        exempt: 0,
        rate: rate
      }
    };
  }

  /**
   * Get VAT rate for country and special zone
   * @param {string} country - Country code
   * @param {string} specialZone - Special economic zone
   * @returns {number} VAT rate
   */
  getRate(country, specialZone = null) {
    if (specialZone && SPECIAL_ZONES[country] && SPECIAL_ZONES[country][specialZone]) {
      return SPECIAL_ZONES[country][specialZone].rate;
    }
    
    return VAT_RATES[country] || 0;
  }

  /**
   * Check if a category is exempt from VAT
   * @param {string} category - Category name
   * @param {string} country - Country code
   * @returns {boolean} Whether category is exempt
   */
  isExempt(category, country) {
    if (!category) return false;
    
    const countryExemptions = EXEMPTIONS[country] || [];
    return countryExemptions.includes(category);
  }

  /**
   * Get currency code for country
   * @returns {string} Currency code
   */
  getCurrency() {
    const currencies = {
      SA: 'SAR',
      AE: 'AED',
      OM: 'OMR',
      BH: 'BHD',
      QA: 'QAR'
    };
    
    return currencies[this.country] || 'USD';
  }

  /**
   * Get locale for country
   * @returns {string} Locale code
   */
  getLocale() {
    const locales = {
      SA: 'ar-SA',
      AE: 'ar-AE',
      OM: 'ar-OM',
      BH: 'ar-BH',
      QA: 'ar-QA'
    };
    
    return locales[this.country] || 'en-US';
  }

  /**
   * Round a decimal value according to settings
   * @param {Decimal} value - Value to round
   * @returns {Decimal} Rounded value
   */
  round(value) {
    const factor = new Decimal(10).pow(this.options.precision);
    return value.mul(factor).toDecimal(this.getRoundingMode()).div(factor);
  }

  /**
   * Format amount as currency
   * @param {number} amount - Amount to format
   * @param {object} options - Formatting options
   * @returns {string} Formatted currency string
   */
  formatCurrency(amount, options = {}) {
    const opts = {
      locale: this.getLocale(),
      currency: this.getCurrency(),
      ...options
    };
    
    return formatCurrency(amount, opts);
  }

  /**
   * Calculate VAT for multiple items
   * @param {Array} items - Array of items with amount and category
   * @param {object} options - Calculation options
   * @returns {object} Bulk calculation result
   */
  calculateBulk(items, options = {}) {
    const results = [];
    let totalAmount = new Decimal(0);
    let totalVAT = new Decimal(0);
    let totalExempt = new Decimal(0);
    
    for (const item of items) {
      const itemOptions = {
        category: item.category || 'standard',
        exempt: item.exempt,
        ...options
      };
      
      const result = this.calculate(item.amount, itemOptions);
      results.push({
        ...result,
        item: item
      });
      
      totalAmount = totalAmount.plus(result.amount);
      totalVAT = totalVAT.plus(result.vat);
      totalExempt = totalExempt.plus(result.breakdown.exempt);
    }
    
    return {
      items: results,
      summary: {
        subtotal: this.round(totalAmount).toNumber(),
        totalVAT: this.round(totalVAT).toNumber(),
        total: this.round(totalAmount.plus(totalVAT)).toNumber(),
        exemptAmount: this.round(totalExempt).toNumber(),
        itemCount: items.length,
        country: this.country,
        currency: this.getCurrency()
      }
    };
  }

  /**
   * Validate VAT number format
   * @param {string} vatNumber - VAT number to validate
   * @returns {object} Validation result
   */
  validateVATNumber(vatNumber) {
    if (!vatNumber) {
      return { valid: false, error: 'VAT number is required' };
    }
    
    const patterns = {
      SA: /^\d{15}$/, // Saudi Arabia: 15 digits
      AE: /^\d{15}$/, // UAE: 15 digits
      OM: /^\d{9}$/,  // Oman: 9 digits
      BH: /^\d{10}$/, // Bahrain: 10 digits
      QA: /^\d{13}$/  // Qatar: 13 digits
    };
    
    const pattern = patterns[this.country];
    if (!pattern) {
      return { valid: false, error: 'Unsupported country' };
    }
    
    const isValid = pattern.test(vatNumber.replace(/[\s-]/g, ''));
    
    return {
      valid: isValid,
      error: isValid ? null : 'Invalid VAT number format',
      country: this.country,
      format: pattern.toString()
    };
  }

  /**
   * Get available special zones for country
   * @returns {Array} List of special zones
   */
  getSpecialZones() {
    const zones = SPECIAL_ZONES[this.country];
    return zones ? Object.keys(zones) : [];
  }

  /**
   * Get available exemption categories for country
   * @returns {Array} List of exempt categories
   */
  getExemptionCategories() {
    return EXEMPTIONS[this.country] || [];
  }
}

/**
 * Create a VAT calculator instance with default settings
 * @param {string} country - Country code
 * @param {object} options - Configuration options
 * @returns {VATCalculator} VAT calculator instance
 */
export function createVATCalculator(country, options = {}) {
  return new VATCalculator(country, options);
}

/**
 * Quick VAT calculation function
 * @param {number} amount - Amount to calculate VAT on
 * @param {string} country - Country code
 * @param {object} options - Calculation options
 * @returns {object} Calculation result
 */
export function calculateVAT(amount, country, options = {}) {
  const calculator = new VATCalculator(country, options);
  return calculator.calculate(amount, options);
}
