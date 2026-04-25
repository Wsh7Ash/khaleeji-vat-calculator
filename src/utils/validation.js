/**
 * Input Validation
 * Validates input data for tax and Zakat calculations
 */

class ValidationUtils {
  constructor() {
    this.countryCodes = ['SA', 'AE', 'OM', 'BH', 'QA', 'KW'];
  }

  validateAmount(amount) {
    const num = parseFloat(amount);
    
    if (isNaN(num)) {
      return { valid: false, error: 'Amount must be a number' };
    }
    
    if (num < 0) {
      return { valid: false, error: 'Amount cannot be negative' };
    }
    
    if (num > Number.MAX_SAFE_INTEGER) {
      return { valid: false, error: 'Amount exceeds maximum safe integer' };
    }
    
    return { valid: true, value: num };
  }

  validateCountryCode(code) {
    const upperCode = code.toUpperCase();
    
    if (!this.countryCodes.includes(upperCode)) {
      return { valid: false, error: `Invalid country code. Must be one of: ${this.countryCodes.join(', ')}` };
    }
    
    return { valid: true, value: upperCode };
  }

  validateVATOptions(options) {
    const errors = [];
    
    if (options.exempt !== undefined && typeof options.exempt !== 'boolean') {
      errors.push('exempt must be a boolean');
    }
    
    if (options.reverseCharge !== undefined && typeof options.reverseCharge !== 'boolean') {
      errors.push('reverseCharge must be a boolean');
    }
    
    if (options.specialZone !== undefined && typeof options.specialZone !== 'string') {
      errors.push('specialZone must be a string');
    }
    
    if (errors.length > 0) {
      return { valid: false, errors: errors };
    }
    
    return { valid: true };
  }

  validateZakatOptions(options) {
    const errors = [];
    
    if (options.gold !== undefined && typeof options.gold !== 'boolean') {
      errors.push('gold must be a boolean');
    }
    
    if (options.silver !== undefined && typeof options.silver !== 'boolean') {
      errors.push('silver must be a boolean');
    }
    
    if (options.agricultural !== undefined && typeof options.agricultural !== 'boolean') {
      errors.push('agricultural must be a boolean');
    }
    
    if (errors.length > 0) {
      return { valid: false, errors: errors };
    }
    
    return { valid: true };
  }
}

export { ValidationUtils };
