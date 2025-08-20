# 📚 Documentação da API - Moçambique

Esta documentação descreve todos os endpoints disponíveis na API da Calculadora de Elegibilidade de Empréstimo adaptada para o mercado moçambicano.

## 🌐 Base URL

```
http://localhost:5000/api
```

## 💰 Valores de Referência

Todos os valores monetários estão em **Meticais Moçambicanos (MZN)**:

- **Renda Mínima**: MT 25.000
- **Valor Mínimo de Empréstimo**: MT 125.000  
- **Valor Máximo de Empréstimo**: MT 25.000.000
- **Renda Máxima**: MT 25.000.000

## 📋 Endpoints

### 1. Health Check

Verifica se a API está funcionando corretamente.

**Endpoint:** `GET /health`

**Resposta de Sucesso:**
```json
{
  "status": "OK",
  "message": "Loan Eligibility Calculator API is running",
  "timestamp": "2025-08-20T18:00:00.000Z"
}
```

**Códigos de Status:**
- `200 OK`: API funcionando normalmente

---

### 2. Avaliação de Empréstimo

Avalia a elegibilidade para empréstimo baseado nos dados do solicitante.

**Endpoint:** `POST /loan/evaluate`

**Headers:**
```
Content-Type: application/json
```

**Corpo da Requisição:**
```json
{
  "fullName": "João Silva Santos",
  "bi": "123456789",
  "birthDate": "1990-05-15",
  "maritalStatus": "married",
  "dependents": 2,
  "grossIncome": 200000,
  "netIncome": 150000,
  "monthlyExpenses": 75000,
  "requestedAmount": 1250000,
  "desiredTerm": 48,
  "employmentType": "clt",
  "timeInCurrentJob": 24,
  "employer": "Empresa ABC Ltda"
}
```

**Parâmetros:**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `fullName` | string | Sim | Nome completo do solicitante |
| `bi` | string | Sim | Bilhete de Identidade válido (9 dígitos) |
| `birthDate` | string | Sim | Data de nascimento (YYYY-MM-DD) |
| `maritalStatus` | string | Sim | Estado civil: "single", "married", "divorced", "widowed" |
| `dependents` | number | Não | Número de dependentes (padrão: 0) |
| `grossIncome` | number | Sim | Renda bruta mensal em meticais |
| `netIncome` | number | Sim | Renda líquida mensal em meticais |
| `monthlyExpenses` | number | Não | Gastos mensais fixos em meticais |
| `requestedAmount` | number | Sim | Valor solicitado do empréstimo em meticais |
| `desiredTerm` | number | Sim | Prazo desejado em meses |
| `employmentType` | string | Sim | Tipo de emprego: "clt", "autonomous", "public_servant", "retired" |
| `timeInCurrentJob` | number | Sim | Tempo no emprego atual em meses |
| `employer` | string | Sim | Nome do empregador ou empresa |

**Resposta de Sucesso (200 OK):**
```json
{
  "success": true,
  "message": "Avaliação realizada com sucesso",
  "data": {
    "evaluation": {
      "status": "approved",
      "creditScore": 750,
      "approvedAmount": 1125000,
      "requestedAmount": 1250000,
      "interestRate": 12.5,
      "recommendedTerm": 48,
      "monthlyPayment": 31269,
      "maxLoanAmount": 1250000,
      "availableIncome": 75000,
      "debtToIncomeRatio": 20.85,
      "reasons": [],
      "failedCriteria": [],
      "evaluationDate": "2025-08-20T18:00:00.000Z"
    },
    "summary": {
      "applicant": {
        "name": "João Silva Santos",
        "bi": "123456789",
        "age": 35,
        "employmentType": "clt",
        "timeInCurrentJob": 24
      },
      "financial": {
        "grossIncome": 8000,
        "netIncome": 6000,
        "monthlyExpenses": 3000,
        "availableIncome": 3000
      },
      "loan": {
        "requestedAmount": 50000,
        "approvedAmount": 45000,
        "interestRate": 12.5,
        "term": 48,
        "monthlyPayment": 1250.75
      },
      "evaluation": {
        "status": "approved",
        "creditScore": 750,
        "reasons": [],
        "evaluationDate": "2025-08-20T18:00:00.000Z"
      }
    }
  }
}
```

**Resposta de Erro de Validação (400 Bad Request):**
```json
{
  "success": false,
  "message": "Dados inválidos",
  "errors": [
    {
      "field": "bi",
      "message": "BI inválido"
    },
    {
      "field": "grossIncome",
      "message": "Renda bruta deve ser maior que zero"
    }
  ]
}
```

**Resposta de Erro Interno (500 Internal Server Error):**
```json
{
  "success": false,
  "message": "Erro interno do servidor",
  "error": "Detalhes do erro"
}
```

**Status da Avaliação:**
- `approved`: Empréstimo aprovado
- `denied`: Empréstimo negado
- `manual_analysis`: Requer análise manual

---

### 3. Geração de Relatório PDF

Gera um relatório em PDF com os resultados da avaliação.

**Endpoint:** `POST /loan/generate-pdf`

**Headers:**
```
Content-Type: application/json
```

**Corpo da Requisição:**
```json
{
  "applicationData": {
    "fullName": "João Silva Santos",
    "cpf": "11144477735",
    "birthDate": "1990-05-15",
    "maritalStatus": "married",
    "dependents": 2,
    "grossIncome": 8000,
    "netIncome": 6000,
    "monthlyExpenses": 3000,
    "requestedAmount": 50000,
    "desiredTerm": 48,
    "employmentType": "clt",
    "timeInCurrentJob": 24,
    "employer": "Empresa ABC Ltda"
  },
  "evaluation": {
    "status": "approved",
    "creditScore": 750,
    "approvedAmount": 45000,
    "interestRate": 12.5,
    "recommendedTerm": 48,
    "monthlyPayment": 1250.75,
    "debtToIncomeRatio": 20.85,
    "reasons": [],
    "failedCriteria": []
  },
  "summary": {
    "applicant": {
      "name": "João Silva Santos",
      "age": 35,
      "employmentType": "clt"
    },
    "financial": {
      "grossIncome": 8000,
      "netIncome": 6000,
      "availableIncome": 3000
    },
    "loan": {
      "requestedAmount": 50000,
      "approvedAmount": 45000,
      "interestRate": 12.5,
      "term": 48
    }
  }
}
```

**Resposta de Sucesso (200 OK):**
- Content-Type: `application/pdf`
- Arquivo PDF com o relatório completo da análise

**Resposta de Erro (400 Bad Request):**
```json
{
  "success": false,
  "message": "Dados insuficientes para gerar o relatório"
}
```

---

## 🔧 Códigos de Status HTTP

| Código | Descrição |
|--------|-----------|
| 200 | OK - Requisição bem-sucedida |
| 400 | Bad Request - Dados inválidos ou malformados |
| 404 | Not Found - Endpoint não encontrado |
| 500 | Internal Server Error - Erro interno do servidor |

## 📝 Exemplos de Uso

### Exemplo com cURL

**Avaliação de Empréstimo:**
```bash
curl -X POST http://localhost:5000/api/loan/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Maria Silva",
    "bi": "987654321",
    "birthDate": "1985-03-20",
    "maritalStatus": "single",
    "dependents": 0,
    "grossIncome": 125000,
    "netIncome": 100000,
    "monthlyExpenses": 50000,
    "requestedAmount": 750000,
    "desiredTerm": 36,
    "employmentType": "clt",
    "timeInCurrentJob": 18,
    "employer": "Empresa XYZ"
  }'
```

**Geração de PDF:**
```bash
curl -X POST http://localhost:5000/api/loan/generate-pdf \
  -H "Content-Type: application/json" \
  -d '{...dados da avaliação...}' \
  --output relatorio.pdf
```

### Exemplo com JavaScript (Fetch)

```javascript
// Avaliação de empréstimo
const evaluateLoan = async (loanData) => {
  try {
    const response = await fetch('http://localhost:5000/api/loan/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(loanData),
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('Avaliação realizada:', result.data);
      return result.data;
    } else {
      console.error('Erro na avaliação:', result.errors);
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Erro de rede:', error);
    throw error;
  }
};

// Geração de PDF
const generatePDF = async (evaluationData) => {
  try {
    const response = await fetch('http://localhost:5000/api/loan/generate-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(evaluationData),
    });

    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'relatorio-emprestimo.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } else {
      throw new Error('Erro ao gerar PDF');
    }
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    throw error;
  }
};
```

## 🛡️ Validações

### Validação de CPF
O CPF deve:
- Conter exatamente 11 dígitos
- Passar na validação do algoritmo de dígitos verificadores
- Não ser uma sequência de números iguais (ex: 11111111111)

### Validação de Idade
- Idade mínima: 18 anos
- Idade máxima: 70 anos

### Validação de Renda
- Renda bruta deve ser maior que zero
- Renda líquida deve ser menor ou igual à renda bruta
- Renda líquida mínima: R$ 1.000,00

### Validação de Emprego
- Tempo mínimo no emprego:
  - CLT: 6 meses
  - Autônomo: 12 meses
  - Funcionário Público: 6 meses
  - Aposentado: Não há requisito mínimo

### Validação de Empréstimo
- Valor mínimo: R$ 1.000,00
- Valor máximo: R$ 500.000,00
- Prazo mínimo: 6 meses
- Prazo máximo: 120 meses

## 🔍 Algoritmo de Avaliação

### Cálculo do Score de Crédito

O score é calculado com base nos seguintes fatores:

1. **Fator Idade (20%)**
   - 18-25 anos: 70%
   - 26-35 anos: 100%
   - 36-45 anos: 95%
   - 46-55 anos: 90%
   - 56-65 anos: 80%
   - 66+ anos: 70%

2. **Fator Renda (30%)**
   - Até R$ 2.000: 60%
   - R$ 2.001 - R$ 5.000: 80%
   - R$ 5.001 - R$ 10.000: 90%
   - R$ 10.001 - R$ 20.000: 95%
   - Acima de R$ 20.000: 100%

3. **Fator Estabilidade Profissional (25%)**
   - Menos de 6 meses: 50%
   - 6-12 meses: 70%
   - 13-24 meses: 85%
   - 25-60 meses: 95%
   - Mais de 60 meses: 100%

4. **Fator Comprometimento de Renda (25%)**
   - Até 20%: 100%
   - 21-30%: 90%
   - 31-40%: 70%
   - Acima de 40%: 50%

**Fórmula Final:**
```
Score = (FatorIdade * 0.2) + (FatorRenda * 0.3) + (FatorEstabilidade * 0.25) + (FatorComprometimento * 0.25)
Score Final = Score * 850 (normalizado para escala 300-850)
```

### Determinação da Taxa de Juros

| Score | Taxa de Juros (ao ano) |
|-------|------------------------|
| 750-850 | 8% - 12% |
| 650-749 | 12% - 18% |
| 550-649 | 18% - 25% |
| 300-549 | Empréstimo negado |

### Critérios de Aprovação

Para aprovação automática, o solicitante deve atender:
- Score mínimo de 550
- Comprometimento de renda máximo de 30%
- Idade entre 18 e 70 anos
- Tempo mínimo no emprego conforme tipo
- Renda líquida mínima de R$ 1.000

## 🚨 Tratamento de Erros

### Códigos de Erro Comuns

| Código | Descrição | Solução |
|--------|-----------|---------|
| `INVALID_BI` | BI inválido | Verificar formato (9 dígitos) |
| `INVALID_AGE` | Idade fora do limite | Verificar data de nascimento |
| `INSUFFICIENT_INCOME` | Renda insuficiente | Aumentar renda ou reduzir valor solicitado |
| `EMPLOYMENT_TIME_TOO_SHORT` | Tempo de emprego insuficiente | Aguardar tempo mínimo no emprego |
| `HIGH_DEBT_RATIO` | Comprometimento de renda alto | Reduzir gastos ou valor solicitado |

### Estrutura de Resposta de Erro

```json
{
  "success": false,
  "message": "Descrição geral do erro",
  "errors": [
    {
      "field": "campo_com_erro",
      "message": "Descrição específica do erro",
      "code": "CODIGO_DO_ERRO"
    }
  ],
  "timestamp": "2025-08-20T18:00:00.000Z"
}
```

## 📊 Monitoramento e Logs

### Logs de Requisição
Todas as requisições são logadas com:
- Timestamp
- IP do cliente
- Endpoint acessado
- Dados da requisição (sem informações sensíveis)
- Tempo de resposta
- Status da resposta

### Métricas Disponíveis
- Número total de avaliações
- Taxa de aprovação
- Tempo médio de resposta
- Erros por tipo
- Distribuição de scores

---

Para mais informações ou suporte, consulte o [README principal](../README.md) ou entre em contato com a equipe de desenvolvimento.

