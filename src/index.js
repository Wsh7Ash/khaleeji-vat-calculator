/**
 * Khaleeji VAT/Zakat Calculator
 * Main entry point for the library
 */

import { VATCalculator } from './vat/calculator';
import { ZakatCalculator } from './zakat/calculator';
import { ShopifyVATCalculator } from './ecommerce/shopify';

export {
  VATCalculator,
  ZakatCalculator,
  ShopifyVATCalculator
};

export default {
  VATCalculator,
  ZakatCalculator,
  ShopifyVATCalculator
};
