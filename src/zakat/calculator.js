/**
 * Zakat Calculator
 * Islamic compliant Zakat calculations
 */

import { NisabCalculator } from './nisab';

class ZakatCalculator {
  constructor(options = {}) {
    this.options = {
      goldRate: options.goldRate || 'market',
      silverRate: options.silverRate || 'market',
      nisabSource: options.nisabSource || 'gold',
      agriculturalRate: options.agriculturalRate || 0.10,
      ...options
    };
    
    this.nisabCalc = new NisabCalculator(this.options);
  }

  calculate(assets, liabilities = 0, options = {}) {
    const totalAssets = parseFloat(assets);
    const totalLiabilities = parseFloat(liabilities);
    
    // Calculate net assets
    const netAssets = totalAssets - totalLiabilities;
    
    // Get current Nisab threshold
    const nisab = this.nisabCalc.getNisab();
    
    // Check if net assets exceed Nisab
    const payable = netAssets >= nisab;
    
    // Calculate Zakat (2.5% for most assets)
    let zakatRate = 0.025; // 2.5%
    
    // Agricultural produce has different rate
    if (options.agricultural) {
      zakatRate = this.options.agriculturalRate;
    }
    
    // Gold and Silver have specific calculations
    if (options.gold) {
      zakatRate = 0.025;
    }
    
    if (options.silver) {
      zakatRate = 0.025;
    }
    
    const zakat = payable ? netAssets * zakatRate : 0;
    
    return {
      assets: totalAssets,
      liabilities: totalLiabilities,
      netAssets: netAssets,
      zakat: zakat,
      rate: zakatRate,
      nisab: nisab,
      payable: payable,
      breakdown: this._createBreakdown(assets, liabilities, options)
    };
  }

  checkNisab(assets) {
    const nisab = this.nisabCalc.getNisab();
    return assets >= nisab;
  }

  getNisab(date = new Date()) {
    return this.nisabCalc.getNisab(date);
  }

  _createBreakdown(assets, liabilities, options) {
    return {
      cash: assets * 0.3,
      gold: options.gold ? assets * 0.2 : 0,
      silver: options.silver ? assets * 0.1 : 0,
      investments: assets * 0.25,
      inventory: assets * 0.15
    };
  }
}

export { ZakatCalculator };
