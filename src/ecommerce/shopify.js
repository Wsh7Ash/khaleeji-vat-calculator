/**
 * Shopify Integration
 * VAT calculator integration for Shopify stores
 */

import { VATCalculator } from '../vat/calculator';

class ShopifyVATCalculator {
  constructor(country, options = {}) {
    this.vatCalc = new VATCalculator(country, options);
    this.country = country;
    this.options = options;
  }

  integrate(config) {
    this.config = config;
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.init());
    } else {
      this.init();
    }
  }

  init() {
    // Find cart elements
    const cartElement = document.querySelector(this.config.cartSelector);
    
    if (cartElement) {
      this.updateCart();
    }

    // Observe cart changes
    this.observeCartChanges();
  }

  updateCart() {
    const subtotal = this.getSubtotal();
    
    if (subtotal) {
      const taxResult = this.vatCalc.calculate(subtotal, {
        exempt: this.hasExemptItems()
      });
      
      this.updateTaxDisplay(taxResult);
      
      if (this.config.updateCallback) {
        this.config.updateCallback(taxResult);
      }
    }
  }

  getSubtotal() {
    const subtotalElement = document.querySelector('[data-cart-subtotal]');
    if (subtotalElement) {
      return parseFloat(subtotalElement.textContent.replace(/[^0-9.]/g, ''));
    }
    return null;
  }

  hasExemptItems() {
    const exemptItems = document.querySelectorAll('[data-exempt="true"]');
    return exemptItems.length > 0;
  }

  updateTaxDisplay(result) {
    const taxLine = document.querySelector(this.config.taxLineSelector);
    if (taxLine) {
      taxLine.textContent = this.vatCalc.formatCurrency(result.vat);
    }
  }

  observeCartChanges() {
    const observer = new MutationObserver(() => {
      this.updateCart();
    });
    
    const cartElement = document.querySelector(this.config.cartSelector);
    if (cartElement) {
      observer.observe(cartElement, { childList: true, subtree: true });
    }
  }
}

export { ShopifyVATCalculator };
