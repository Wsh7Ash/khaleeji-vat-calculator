/**
 * Asset Classification
 * Classifies assets for Zakat calculation purposes
 */

class AssetClassifier {
  constructor() {
    this.assetTypes = {
      cash: ['cash', 'bank_balance', 'savings', 'checking_account'],
      gold: ['gold', 'gold_jewelry', 'gold_bullion', 'gold_coins'],
      silver: ['silver', 'silver_jewelry', 'silver_bullion', 'silver_coins'],
      investments: ['stocks', 'bonds', 'mutual_funds', 'etf', 'investment_property'],
      inventory: ['inventory', 'merchandise', 'stock_in_trade', 'raw_materials'],
      receivables: ['accounts_receivable', 'loans_given', 'money_owed'],
      property: ['real_estate', 'property', 'land', 'buildings']
    };
  }

  classify(assetName, value) {
    const normalized = assetName.toLowerCase().replace(/[_\s]/g, '_');
    
    for (const [type, keywords] of Object.entries(this.assetTypes)) {
      if (keywords.some(keyword => normalized.includes(keyword))) {
        return {
          type: type,
          name: assetName,
          value: value,
          zakatable: this._isZakatable(type)
        };
      }
    }
    
    return {
      type: 'other',
      name: assetName,
      value: value,
      zakatable: false
    };
  }

  _isZakatable(type) {
    // All asset types are zakatable except some property types
    return type !== 'property' || type === 'investment_property';
  }

  calculateTotalByType(assets) {
    const totals = {};
    
    for (const asset of assets) {
      const classification = this.classify(asset.name, asset.value);
      
      if (!totals[classification.type]) {
        totals[classification.type] = 0;
      }
      
      totals[classification.type] += asset.value;
    }
    
    return totals;
  }
}

export { AssetClassifier };
