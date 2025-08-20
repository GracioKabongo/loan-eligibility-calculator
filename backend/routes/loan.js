const express = require('express');
const router = express.Router();
const { validateLoanApplication } = require('../utils/validators');
const LoanCalculator = require('../services/loanCalculator');
const PDFGenerator = require('../services/pdfGenerator');

const loanCalculator = new LoanCalculator();
const pdfGenerator = new PDFGenerator();

// POST /api/loan/evaluate
// Evaluate loan eligibility
router.post('/evaluate', async (req, res) => {
  try {
    // Validate input data
    const validation = validateLoanApplication(req.body);
    
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: validation.errors
      });
    }
    
    // Calculate loan eligibility
    const evaluation = loanCalculator.evaluateLoanEligibility(validation.data);
    const summary = loanCalculator.generateLoanSummary(validation.data, evaluation);
    
    res.json({
      success: true,
      message: 'Avaliação realizada com sucesso',
      data: {
        evaluation,
        summary
      }
    });
    
  } catch (error) {
    console.error('Error evaluating loan:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/loan/generate-pdf
// Generate PDF report
router.post('/generate-pdf', async (req, res) => {
  try {
    const { applicationData, evaluation, summary } = req.body;
    
    if (!applicationData || !evaluation || !summary) {
      return res.status(400).json({
        success: false,
        message: 'Dados insuficientes para gerar o PDF'
      });
    }
    
    // Generate PDF
    const pdfBuffer = await pdfGenerator.generateLoanReport({
      applicationData,
      evaluation,
      summary
    });
    
    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=relatorio-emprestimo.pdf');
    res.setHeader('Content-Length', pdfBuffer.length);
    
    res.send(pdfBuffer);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao gerar PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/loan/interest-rates
// Get current interest rates
router.get('/interest-rates', (req, res) => {
  try {
    const rates = {
      'public_servant': 12.0,
      'clt': 15.0,
      'retired': 18.0,
      'autonomous': 22.0
    };
    
    res.json({
      success: true,
      message: 'Taxas de juros obtidas com sucesso',
      data: rates
    });
    
  } catch (error) {
    console.error('Error getting interest rates:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao obter taxas de juros',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/loan/simulate
// Simulate loan scenarios
router.post('/simulate', async (req, res) => {
  try {
    const { amount, term, employmentType } = req.body;
    
    if (!amount || !term || !employmentType) {
      return res.status(400).json({
        success: false,
        message: 'Parâmetros obrigatórios: amount, term, employmentType'
      });
    }
    
    const interestRates = {
      'public_servant': 0.12,
      'clt': 0.15,
      'retired': 0.18,
      'autonomous': 0.22
    };
    
    const interestRate = interestRates[employmentType];
    if (!interestRate) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de emprego inválido'
      });
    }
    
    const monthlyPayment = loanCalculator.calculateMonthlyPayment(
      amount, 
      interestRate, 
      term
    );
    
    const totalAmount = monthlyPayment * term;
    const totalInterest = totalAmount - amount;
    
    res.json({
      success: true,
      message: 'Simulação realizada com sucesso',
      data: {
        loanAmount: amount,
        term: term,
        interestRate: Math.round(interestRate * 10000) / 100,
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100
      }
    });
    
  } catch (error) {
    console.error('Error simulating loan:', error);
    res.status(500).json({
      success: false,
      message: 'Erro na simulação',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

