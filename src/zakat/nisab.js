/**
 * Nisab Calculator
 * Calculates Nisab threshold based on gold and silver prices
 */

class NisabCalculator {
  constructor(options = {}) {
    this.options = {
      goldRate: options.goldRate || 'market',
      silverRate: options.silverRate || 'market',
      nisabSource: options.nisabSource || 'gold',
      ...options
    };
    
    // Fixed rates (in grams and prices)
    this.goldNisabGrams = 87.48; // Gold Nisab in grams
    this.silverNisabGrams = 612.36; // Silver Nisab in grams
    
    // Market prices (approximate, should be updated from API)
    this.goldPricePerGram = 65.0; // SAR per gram
    this.silverPricePerGram = 3.5; // SAR per gram
  }

  getNisab(date = new Date()) {
    if (this.options.nisabSource === 'gold') {
      return this.goldNisabGrams * this.goldPricePerGram;
    } else {
      return this.silverNisabGrams * this.silverPricePerGram;
    }
  }

  getGoldNisab() {
    return this.goldNisabGrams * this.goldPricePerGram;
  }

  getSilverNisab() {
    return this.silverNisabGrams * this.silverPricePerGram;
  }

  updateGoldPrice(pricePerGram) {
    this.goldPricePerGram = pricePerGram;
  }

  updateSilverPrice(pricePerGram) {
    this.silverPricePerGram = pricePerGram;
  }
}

export { NisabCalculator };
