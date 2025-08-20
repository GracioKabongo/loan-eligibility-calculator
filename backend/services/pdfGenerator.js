const PDFDocument = require('pdfkit');
const moment = require('moment');

class PDFGenerator {
  constructor() {
    // Set Portuguese locale for moment
    moment.locale('pt-br');
  }
  
  async generateLoanReport(data) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: {
            top: 50,
            bottom: 50,
            left: 50,
            right: 50
          }
        });
        
        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });
        
        // Generate PDF content
        this.addHeader(doc);
        this.addApplicantInfo(doc, data.applicationData, data.summary);
        this.addFinancialInfo(doc, data.summary);
        this.addLoanDetails(doc, data.evaluation, data.summary);
        this.addEvaluationResult(doc, data.evaluation);
        this.addFooter(doc);
        
        doc.end();
        
      } catch (error) {
        reject(error);
      }
    });
  }
  
  addHeader(doc) {
    // Title
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .text('RELATÓRIO DE ANÁLISE DE CRÉDITO', 50, 50, { align: 'center' });
    
    // Subtitle
    doc.fontSize(14)
       .font('Helvetica')
       .text('Calculadora de Elegibilidade de Empréstimo', 50, 80, { align: 'center' });
    
    // Date
    doc.fontSize(10)
       .text(`Gerado em: ${moment().format('DD/MM/YYYY HH:mm:ss')}`, 50, 100, { align: 'right' });
    
    // Line separator
    doc.moveTo(50, 120)
       .lineTo(545, 120)
       .stroke();
    
    doc.y = 140;
  }
  
  addApplicantInfo(doc, applicationData, summary) {
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .text('DADOS DO SOLICITANTE', 50, doc.y);
    
    doc.y += 20;
    
    const applicantInfo = [
      ['Nome:', applicationData.fullName],
      ['CPF:', applicationData.cpf],
      ['Idade:', `${summary.applicant.age} anos`],
      ['Estado Civil:', this.translateMaritalStatus(applicationData.maritalStatus)],
      ['Dependentes:', applicationData.dependents],
      ['Tipo de Emprego:', this.translateEmploymentType(applicationData.employmentType)],
      ['Tempo no Emprego:', `${applicationData.timeInCurrentJob} meses`],
      ['Empregador:', applicationData.employer]
    ];
    
    applicantInfo.forEach(([label, value]) => {
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text(label, 50, doc.y, { width: 150, continued: true })
         .font('Helvetica')
         .text(value, { width: 350 });
      doc.y += 15;
    });
    
    doc.y += 10;
  }
  
  addFinancialInfo(doc, summary) {
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .text('INFORMAÇÕES FINANCEIRAS', 50, doc.y);
    
    doc.y += 20;
    
    const financialInfo = [
      ['Renda Bruta Mensal:', this.formatCurrency(summary.financial.grossIncome)],
      ['Renda Líquida Mensal:', this.formatCurrency(summary.financial.netIncome)],
      ['Gastos Mensais:', this.formatCurrency(summary.financial.monthlyExpenses)],
      ['Renda Disponível:', this.formatCurrency(summary.financial.availableIncome)]
    ];
    
    financialInfo.forEach(([label, value]) => {
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text(label, 50, doc.y, { width: 150, continued: true })
         .font('Helvetica')
         .text(value, { width: 350 });
      doc.y += 15;
    });
    
    doc.y += 10;
  }
  
  addLoanDetails(doc, evaluation, summary) {
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .text('DETALHES DO EMPRÉSTIMO', 50, doc.y);
    
    doc.y += 20;
    
    const loanInfo = [
      ['Valor Solicitado:', this.formatCurrency(summary.loan.requestedAmount)],
      ['Valor Aprovado:', this.formatCurrency(summary.loan.approvedAmount)],
      ['Taxa de Juros:', `${summary.loan.interestRate}% ao ano`],
      ['Prazo:', `${summary.loan.term} meses`],
      ['Parcela Mensal:', this.formatCurrency(summary.loan.monthlyPayment)],
      ['Comprometimento da Renda:', `${evaluation.debtToIncomeRatio}%`]
    ];
    
    loanInfo.forEach(([label, value]) => {
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text(label, 50, doc.y, { width: 150, continued: true })
         .font('Helvetica')
         .text(value, { width: 350 });
      doc.y += 15;
    });
    
    doc.y += 10;
  }
  
  addEvaluationResult(doc, evaluation) {
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .text('RESULTADO DA ANÁLISE', 50, doc.y);
    
    doc.y += 20;
    
    // Status
    const statusColor = this.getStatusColor(evaluation.status);
    const statusText = this.translateStatus(evaluation.status);
    
    doc.fontSize(14)
       .font('Helvetica-Bold')
       .fillColor(statusColor)
       .text(`Status: ${statusText}`, 50, doc.y);
    
    doc.fillColor('black');
    doc.y += 25;
    
    // Credit Score
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text(`Score de Crédito: ${evaluation.creditScore}`, 50, doc.y);
    
    doc.y += 20;
    
    // Reasons
    if (evaluation.reasons && evaluation.reasons.length > 0) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('Observações:', 50, doc.y);
      
      doc.y += 15;
      
      evaluation.reasons.forEach(reason => {
        doc.fontSize(10)
           .font('Helvetica')
           .text(`• ${reason}`, 60, doc.y);
        doc.y += 12;
      });
    }
    
    // Failed criteria (if any)
    if (evaluation.failedCriteria && evaluation.failedCriteria.length > 0) {
      doc.y += 10;
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .fillColor('red')
         .text('Critérios não atendidos:', 50, doc.y);
      
      doc.fillColor('black');
      doc.y += 15;
      
      evaluation.failedCriteria.forEach(criteria => {
        doc.fontSize(10)
           .font('Helvetica')
           .text(`• ${this.translateCriteria(criteria)}`, 60, doc.y);
        doc.y += 12;
      });
    }
  }
  
  addFooter(doc) {
    const pageHeight = doc.page.height;
    const footerY = pageHeight - 80;
    
    // Line separator
    doc.moveTo(50, footerY)
       .lineTo(545, footerY)
       .stroke();
    
    // Footer text
    doc.fontSize(8)
       .font('Helvetica')
       .text('Este relatório é uma simulação e não constitui uma proposta de crédito.', 50, footerY + 10, { align: 'center' });
    
    doc.text('Para efetivar o empréstimo, procure uma agência bancária.', 50, footerY + 25, { align: 'center' });
    
    // Page number
    doc.text(`Página 1 de 1`, 50, footerY + 45, { align: 'center' });
  }
  
  formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }
  
  translateMaritalStatus(status) {
    const translations = {
      'single': 'Solteiro(a)',
      'married': 'Casado(a)',
      'divorced': 'Divorciado(a)',
      'widowed': 'Viúvo(a)'
    };
    return translations[status] || status;
  }
  
  translateEmploymentType(type) {
    const translations = {
      'clt': 'CLT',
      'autonomous': 'Autônomo',
      'public_servant': 'Funcionário Público',
      'retired': 'Aposentado'
    };
    return translations[type] || type;
  }
  
  translateStatus(status) {
    const translations = {
      'approved': 'APROVADO',
      'denied': 'NEGADO',
      'manual_analysis': 'ANÁLISE MANUAL'
    };
    return translations[status] || status;
  }
  
  getStatusColor(status) {
    const colors = {
      'approved': 'green',
      'denied': 'red',
      'manual_analysis': 'orange'
    };
    return colors[status] || 'black';
  }
  
  translateCriteria(criteria) {
    const translations = {
      'minimumAge': 'Idade mínima (18 anos)',
      'maximumAge': 'Idade máxima (75 anos)',
      'minimumIncome': 'Renda mínima (R$ 1.000)',
      'jobStability': 'Estabilidade no emprego',
      'positiveAvailableIncome': 'Renda disponível positiva',
      'reasonableDebtRatio': 'Relação dívida/renda aceitável'
    };
    return translations[criteria] || criteria;
  }
}

module.exports = PDFGenerator;

