/**
 * API Server
 * RESTful API server for VAT and Zakat calculations
 */

import express from 'express';
import { VATCalculator } from '../vat/calculator';
import { ZakatCalculator } from '../zakat/calculator';

const app = express();
app.use(express.json());

// VAT calculation endpoint
app.post('/api/v1/vat/calculate', (req, res) => {
  try {
    const { amount, country, exempt, reverseCharge, specialZone, category } = req.body;
    
    const vatCalc = new VATCalculator(country);
    const result = vatCalc.calculate(amount, {
      exempt,
      reverseCharge,
      specialZone,
      category
    });
    
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Reverse VAT calculation endpoint
app.post('/api/v1/vat/reverse', (req, res) => {
  try {
    const { total, country, options } = req.body;
    
    const vatCalc = new VATCalculator(country);
    const result = vatCalc.reverseCalculate(total, options);
    
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get VAT rates endpoint
app.get('/api/v1/vat/rates', (req, res) => {
  try {
    const { country, specialZone } = req.query;
    
    const vatCalc = new VATCalculator(country);
    const rate = vatCalc.getRate(country, specialZone);
    
    res.json({ country, specialZone, rate });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Zakat calculation endpoint
app.post('/api/v1/zakat/calculate', (req, res) => {
  try {
    const { assets, liabilities, gold, silver, agricultural } = req.body;
    
    const zakatCalc = new ZakatCalculator();
    const result = zakatCalc.calculate(assets, liabilities, {
      gold,
      silver,
      agricultural
    });
    
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get Nisab endpoint
app.get('/api/v1/zakat/nisab', (req, res) => {
  try {
    const zakatCalc = new ZakatCalculator();
    const nisab = zakatCalc.getNisab();
    
    res.json({ nisab });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;
