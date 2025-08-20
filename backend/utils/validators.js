const Joi = require('joi');

// BI (Bilhete de Identidade) validation function for Mozambique
const validateBI = (bi) => {
  // Remove non-numeric characters
  bi = bi.replace(/[^\d]/g, '');
  
  // Check if BI has 9 digits (format: 123456789)
  if (bi.length !== 9) return false;
  
  // Check if all digits are the same
  if (/^(\d)\1{8}$/.test(bi)) return false;
  
  // Basic validation - BI should be numeric and within reasonable range
  const biNumber = parseInt(bi);
  if (biNumber < 100000000 || biNumber > 999999999) return false;
  
  return true;
};

// Loan application validation schema
const loanApplicationSchema = Joi.object({
  // Personal data
  fullName: Joi.string()
    .min(3)
    .max(100)
    .pattern(/^[a-zA-ZÀ-ÿ\s]+$/)
    .required()
    .messages({
      'string.min': 'Nome deve ter pelo menos 3 caracteres',
      'string.max': 'Nome deve ter no máximo 100 caracteres',
      'string.pattern.base': 'Nome deve conter apenas letras e espaços',
      'any.required': 'Nome completo é obrigatório'
    }),
  
  bi: Joi.string()
    .pattern(/^\d{9}$/)
    .custom((value, helpers) => {
      if (!validateBI(value)) {
        return helpers.error('any.invalid');
      }
      return value;
    })
    .required()
    .messages({
      'string.pattern.base': 'BI deve conter exatamente 9 dígitos',
      'any.invalid': 'BI inválido',
      'any.required': 'BI é obrigatório'
    }),
  
  birthDate: Joi.date()
    .max('now')
    .min('1900-01-01')
    .required()
    .messages({
      'date.max': 'Data de nascimento não pode ser no futuro',
      'date.min': 'Data de nascimento inválida',
      'any.required': 'Data de nascimento é obrigatória'
    }),
  
  maritalStatus: Joi.string()
    .valid('single', 'married', 'divorced', 'widowed')
    .required()
    .messages({
      'any.only': 'Estado civil deve ser: solteiro, casado, divorciado ou viúvo',
      'any.required': 'Estado civil é obrigatório'
    }),
  
  dependents: Joi.number()
    .integer()
    .min(0)
    .max(20)
    .required()
    .messages({
      'number.min': 'Número de dependentes não pode ser negativo',
      'number.max': 'Número de dependentes muito alto',
      'any.required': 'Número de dependentes é obrigatório'
    }),
  
  // Financial data
  grossIncome: Joi.number()
    .positive()
    .min(25000)
    .max(25000000)
    .required()
    .messages({
      'number.positive': 'Renda bruta deve ser positiva',
      'number.min': 'Renda bruta deve ser pelo menos MT 25.000',
      'number.max': 'Renda bruta não pode exceder MT 25.000.000',
      'any.required': 'Renda bruta é obrigatória'
    }),
  
  netIncome: Joi.number()
    .positive()
    .min(25000)
    .max(25000000)
    .required()
    .messages({
      'number.positive': 'Renda líquida deve ser positiva',
      'number.min': 'Renda líquida deve ser pelo menos MT 25.000',
      'number.max': 'Renda líquida não pode exceder MT 25.000.000',
      'any.required': 'Renda líquida é obrigatória'
    }),
  
  monthlyExpenses: Joi.number()
    .min(0)
    .max(25000000)
    .required()
    .messages({
      'number.min': 'Gastos mensais não podem ser negativos',
      'number.max': 'Gastos mensais não podem exceder MT 25.000.000',
      'any.required': 'Gastos mensais são obrigatórios'
    }),
  
  requestedAmount: Joi.number()
    .positive()
    .min(125000)
    .max(25000000)
    .required()
    .messages({
      'number.positive': 'Valor solicitado deve ser positivo',
      'number.min': 'Valor solicitado deve ser pelo menos MT 125.000',
      'number.max': 'Valor solicitado não pode exceder MT 25.000.000',
      'any.required': 'Valor solicitado é obrigatório'
    }),
  
  desiredTerm: Joi.number()
    .integer()
    .min(6)
    .max(360)
    .required()
    .messages({
      'number.min': 'Prazo mínimo é de 6 meses',
      'number.max': 'Prazo máximo é de 360 meses',
      'any.required': 'Prazo desejado é obrigatório'
    }),
  
  // Professional data
  employmentType: Joi.string()
    .valid('clt', 'autonomous', 'public_servant', 'retired')
    .required()
    .messages({
      'any.only': 'Tipo de emprego deve ser: CLT, autônomo, funcionário público ou aposentado',
      'any.required': 'Tipo de emprego é obrigatório'
    }),
  
  timeInCurrentJob: Joi.number()
    .integer()
    .min(0)
    .max(600)
    .required()
    .messages({
      'number.min': 'Tempo no emprego atual não pode ser negativo',
      'number.max': 'Tempo no emprego atual muito alto',
      'any.required': 'Tempo no emprego atual é obrigatório'
    }),
  
  employer: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Nome do empregador deve ter pelo menos 2 caracteres',
      'string.max': 'Nome do empregador deve ter no máximo 100 caracteres',
      'any.required': 'Nome do empregador é obrigatório'
    })
});

// Custom validation for related fields
const validateLoanApplication = (data) => {
  const { error, value } = loanApplicationSchema.validate(data, { abortEarly: false });
  
  if (error) {
    return {
      isValid: false,
      errors: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    };
  }
  
  // Additional business logic validations
  const additionalErrors = [];
  
  // Check if net income is not greater than gross income
  if (value.netIncome > value.grossIncome) {
    additionalErrors.push({
      field: 'netIncome',
      message: 'Renda líquida não pode ser maior que a renda bruta'
    });
  }
  
  // Check age (minimum 18 years)
  const age = new Date().getFullYear() - new Date(value.birthDate).getFullYear();
  if (age < 18) {
    additionalErrors.push({
      field: 'birthDate',
      message: 'Idade mínima é de 18 anos'
    });
  }
  
  // Check if monthly expenses are reasonable compared to income
  if (value.monthlyExpenses > value.netIncome) {
    additionalErrors.push({
      field: 'monthlyExpenses',
      message: 'Gastos mensais não podem ser maiores que a renda líquida'
    });
  }
  
  if (additionalErrors.length > 0) {
    return {
      isValid: false,
      errors: additionalErrors
    };
  }
  
  return {
    isValid: true,
    data: value
  };
};

module.exports = {
  validateBI,
  validateLoanApplication,
  loanApplicationSchema
};

