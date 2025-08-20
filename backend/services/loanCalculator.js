const moment = require('moment');

class LoanCalculator {
  constructor() {
    // Interest rates by employment type (annual %)
    this.interestRates = {
      'public_servant': 0.12, // 12% per year
      'clt': 0.15,           // 15% per year
      'retired': 0.18,       // 18% per year
      'autonomous': 0.22     // 22% per year
    };
    
    // Maximum debt-to-income ratio
    this.maxDebtToIncomeRatio = 0.30; // 30%
    
    // Minimum time in current job (months)
    this.minJobStability = {
      'public_servant': 6,
      'clt': 12,
      'retired': 0,
      'autonomous': 24
    };
  }
  
  calculateAge(birthDate) {
    return moment().diff(moment(birthDate), 'years');
  }
  
  calculateCreditScore(data) {
    let score = 600; // Base score
    
    const age = this.calculateAge(data.birthDate);
    const availableIncome = data.netIncome - data.monthlyExpenses;
    const incomeStability = data.timeInCurrentJob;
    
    // Age factor (25-65 is optimal)
    if (age >= 25 && age <= 65) {
      score += 50;
    } else if (age < 25) {
      score -= 30;
    } else {
      score -= 20;
    }
    
    // Income level factor
    if (data.netIncome >= 250000) { // MT 250.000
      score += 100;
    } else if (data.netIncome >= 125000) { // MT 125.000
      score += 50;
    } else if (data.netIncome >= 50000) { // MT 50.000
      score += 20;
    }
    
    // Employment stability
    const minStability = this.minJobStability[data.employmentType];
    if (incomeStability >= minStability * 2) {
      score += 80;
    } else if (incomeStability >= minStability) {
      score += 40;
    } else {
      score -= 100;
    }
    
    // Employment type factor
    switch (data.employmentType) {
      case 'public_servant':
        score += 100;
        break;
      case 'clt':
        score += 60;
        break;
      case 'retired':
        score += 40;
        break;
      case 'autonomous':
        score += 20;
        break;
    }
    
    // Marital status factor
    if (data.maritalStatus === 'married') {
      score += 30;
    }
    
    // Dependents factor (more dependents = higher risk)
    score -= data.dependents * 10;
    
    // Available income factor
    const availableIncomeRatio = availableIncome / data.netIncome;
    if (availableIncomeRatio >= 0.5) {
      score += 60;
    } else if (availableIncomeRatio >= 0.3) {
      score += 30;
    } else if (availableIncomeRatio < 0.1) {
      score -= 80;
    }
    
    // Ensure score is within valid range
    return Math.max(300, Math.min(850, score));
  }
  
  calculateMaxLoanAmount(data) {
    const availableIncome = data.netIncome - data.monthlyExpenses;
    const maxMonthlyPayment = availableIncome * this.maxDebtToIncomeRatio;
    
    const interestRate = this.interestRates[data.employmentType];
    const monthlyRate = interestRate / 12;
    const termInMonths = Math.min(data.desiredTerm, 360);
    
    // Calculate maximum loan amount using PMT formula
    const maxLoanAmount = maxMonthlyPayment * 
      ((1 - Math.pow(1 + monthlyRate, -termInMonths)) / monthlyRate);
    
    return Math.floor(maxLoanAmount);
  }
  
  calculateMonthlyPayment(principal, interestRate, termInMonths) {
    const monthlyRate = interestRate / 12;
    
    if (monthlyRate === 0) {
      return principal / termInMonths;
    }
    
    return principal * 
      (monthlyRate * Math.pow(1 + monthlyRate, termInMonths)) /
      (Math.pow(1 + monthlyRate, termInMonths) - 1);
  }
  
  evaluateLoanEligibility(data) {
    const creditScore = this.calculateCreditScore(data);
    const maxLoanAmount = this.calculateMaxLoanAmount(data);
    const availableIncome = data.netIncome - data.monthlyExpenses;
    const age = this.calculateAge(data.birthDate);
    
    // Check basic eligibility criteria
    const eligibilityCriteria = {
      minimumAge: age >= 18,
      maximumAge: age <= 75,
      minimumIncome: data.netIncome >= 25000, // MT 25.000
      jobStability: data.timeInCurrentJob >= this.minJobStability[data.employmentType],
      positiveAvailableIncome: availableIncome > 0,
      reasonableDebtRatio: (data.monthlyExpenses / data.netIncome) <= 0.7
    };
    
    const failedCriteria = Object.entries(eligibilityCriteria)
      .filter(([key, value]) => !value)
      .map(([key]) => key);
    
    // Determine approval status
    let status = 'approved';
    let approvedAmount = Math.min(data.requestedAmount, maxLoanAmount);
    let interestRate = this.interestRates[data.employmentType];
    let recommendedTerm = data.desiredTerm;
    let reasons = [];
    
    // Check if basic criteria are met
    if (failedCriteria.length > 0) {
      status = 'denied';
      approvedAmount = 0;
      reasons.push('Não atende aos critérios básicos de elegibilidade');
    }
    // Check credit score
    else if (creditScore < 400) {
      status = 'denied';
      approvedAmount = 0;
      reasons.push('Score de crédito muito baixo');
    }
    // Manual analysis required
    else if (creditScore < 550 || data.requestedAmount > maxLoanAmount * 1.2) {
      status = 'manual_analysis';
      approvedAmount = Math.min(data.requestedAmount, maxLoanAmount * 0.8);
      reasons.push('Requer análise manual devido ao perfil de risco');
    }
    // Approved but with conditions
    else if (data.requestedAmount > maxLoanAmount) {
      approvedAmount = maxLoanAmount;
      reasons.push('Valor aprovado menor que o solicitado devido à capacidade de pagamento');
    }
    
    // Adjust interest rate based on credit score
    if (status === 'approved' || status === 'manual_analysis') {
      if (creditScore >= 750) {
        interestRate *= 0.9; // 10% discount
      } else if (creditScore >= 650) {
        interestRate *= 0.95; // 5% discount
      } else if (creditScore < 550) {
        interestRate *= 1.1; // 10% increase
      }
    }
    
    // Calculate monthly payment for approved amount
    let monthlyPayment = 0;
    if (approvedAmount > 0) {
      monthlyPayment = this.calculateMonthlyPayment(
        approvedAmount, 
        interestRate, 
        recommendedTerm
      );
      
      // Adjust term if monthly payment is too high
      const maxAffordablePayment = availableIncome * this.maxDebtToIncomeRatio;
      if (monthlyPayment > maxAffordablePayment && status !== 'denied') {
        // Recalculate with maximum affordable payment
        const maxTermForAmount = Math.log(1 - (approvedAmount * (interestRate / 12)) / maxAffordablePayment) / 
                                Math.log(1 + (interestRate / 12)) * -1;
        
        if (maxTermForAmount <= 360) {
          recommendedTerm = Math.ceil(maxTermForAmount);
          monthlyPayment = this.calculateMonthlyPayment(approvedAmount, interestRate, recommendedTerm);
        } else {
          // Reduce approved amount to fit in maximum term
          approvedAmount = maxAffordablePayment * 
            ((1 - Math.pow(1 + (interestRate / 12), -360)) / (interestRate / 12));
          recommendedTerm = 360;
          monthlyPayment = this.calculateMonthlyPayment(approvedAmount, interestRate, recommendedTerm);
          reasons.push('Valor e prazo ajustados para adequar à capacidade de pagamento');
        }
      }
    }
    
    return {
      status,
      creditScore,
      approvedAmount: Math.floor(approvedAmount),
      requestedAmount: data.requestedAmount,
      interestRate: Math.round(interestRate * 10000) / 100, // Convert to percentage with 2 decimals
      recommendedTerm,
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      maxLoanAmount: Math.floor(maxLoanAmount),
      availableIncome: Math.round(availableIncome * 100) / 100,
      debtToIncomeRatio: Math.round((monthlyPayment / data.netIncome) * 10000) / 100,
      reasons,
      failedCriteria,
      evaluationDate: new Date().toISOString()
    };
  }
  
  generateLoanSummary(data, evaluation) {
    return {
      applicant: {
        name: data.fullName,
        bi: data.bi,
        age: this.calculateAge(data.birthDate),
        employmentType: data.employmentType,
        timeInCurrentJob: data.timeInCurrentJob
      },
      financial: {
        grossIncome: data.grossIncome,
        netIncome: data.netIncome,
        monthlyExpenses: data.monthlyExpenses,
        availableIncome: evaluation.availableIncome
      },
      loan: {
        requestedAmount: data.requestedAmount,
        approvedAmount: evaluation.approvedAmount,
        interestRate: evaluation.interestRate,
        term: evaluation.recommendedTerm,
        monthlyPayment: evaluation.monthlyPayment
      },
      evaluation: {
        status: evaluation.status,
        creditScore: evaluation.creditScore,
        reasons: evaluation.reasons,
        evaluationDate: evaluation.evaluationDate
      }
    };
  }
}

module.exports = LoanCalculator;

