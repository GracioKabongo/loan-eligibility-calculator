# 🏦 Calculadora de Elegibilidade de Empréstimo - Moçambique

Uma aplicação web completa para avaliar a elegibilidade de empréstimos pessoais em Moçambique, desenvolvida com React.js no frontend e Node.js/Express no backend. O sistema inclui validações robustas, cálculos financeiros precisos adaptados ao mercado moçambicano e geração de relatórios em PDF.

## 🚀 Funcionalidades

### ✨ Principais Características

- **Interface Intuitiva**: Formulário multi-etapas com design responsivo
- **Validações Robustas**: Validação de BI, dados financeiros e critérios de elegibilidade
- **Cálculos Precisos**: Algoritmo de avaliação baseado em critérios bancários moçambicanos
- **Relatório PDF**: Geração automática de relatório detalhado da análise
- **Score de Crédito**: Simulação de score baseado no perfil do solicitante
- **Análise Completa**: Avaliação de capacidade de pagamento e risco
- **Moeda Local**: Todos os valores em Meticais (MZN)

### 🎯 Funcionalidades Detalhadas

#### 📋 Coleta de Dados
- **Dados Pessoais**: Nome, BI, data de nascimento, estado civil, dependentes
- **Dados Financeiros**: Renda bruta/líquida, gastos mensais, valor solicitado, prazo
- **Dados Profissionais**: Tipo de emprego, tempo no emprego atual, empregador

#### 🔍 Análise e Avaliação
- **Validação de BI**: Verificação automática da validade do documento
- **Cálculo de Score**: Algoritmo que considera idade, renda, estabilidade profissional
- **Análise de Risco**: Avaliação baseada em critérios bancários estabelecidos
- **Capacidade de Pagamento**: Cálculo do comprometimento de renda

#### 📊 Resultados
- **Status da Aprovação**: Aprovado, Negado ou Análise Manual
- **Valor Aprovado**: Montante máximo liberado baseado no perfil
- **Condições do Empréstimo**: Taxa de juros, prazo recomendado, parcela mensal
- **Relatório Detalhado**: Documento PDF com todos os detalhes da análise

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React.js 18**: Biblioteca principal para interface do usuário
- **Vite**: Build tool e servidor de desenvolvimento
- **Tailwind CSS**: Framework CSS para estilização
- **Lucide React**: Biblioteca de ícones
- **Axios**: Cliente HTTP para comunicação com API

### Backend
- **Node.js**: Runtime JavaScript
- **Express.js**: Framework web para APIs
- **Joi**: Biblioteca para validação de dados
- **PDFKit**: Geração de documentos PDF
- **CORS**: Middleware para Cross-Origin Resource Sharing
- **Helmet**: Middleware de segurança

### Ferramentas de Desenvolvimento
- **ESLint**: Linting de código JavaScript
- **Prettier**: Formatação automática de código
- **Nodemon**: Auto-restart do servidor durante desenvolvimento

## 📁 Estrutura do Projeto

```
loan-eligibility-calculator/
├── frontend/                 # Aplicação React
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   │   ├── LoanForm.jsx
│   │   │   ├── ResultDisplay.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── App.jsx          # Componente principal
│   │   └── main.jsx         # Ponto de entrada
│   ├── public/              # Arquivos estáticos
│   └── package.json         # Dependências do frontend
├── backend/                 # API Node.js/Express
│   ├── routes/              # Rotas da API
│   │   └── loan.js
│   ├── services/            # Lógica de negócio
│   │   ├── loanCalculator.js
│   │   └── pdfGenerator.js
│   ├── utils/               # Utilitários
│   │   └── validators.js
│   ├── server.js            # Servidor principal
│   └── package.json         # Dependências do backend
├── docs/                    # Documentação
│   ├── API.md              # Documentação da API
│   └── screenshots/        # Capturas de tela
└── README.md               # Este arquivo
```

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js (versão 16 ou superior)
- npm ou yarn

### 1. Clone o Repositório
```bash
git clone https://github.com/seu-usuario/loan-eligibility-calculator.git
cd loan-eligibility-calculator
```

### 2. Configuração do Backend
```bash
cd backend
npm install
npm run dev
```
O servidor estará rodando em `http://localhost:5000`

### 3. Configuração do Frontend
```bash
cd frontend
npm install
npm run dev
```
A aplicação estará disponível em `http://localhost:5173`

### 4. Acesso à Aplicação
Abra seu navegador e acesse `http://localhost:5173` para usar a calculadora.

## 📖 Como Usar

### Passo 1: Dados Pessoais
- Preencha seu nome completo
- Insira um BI válido (9 dígitos)
- Informe sua data de nascimento
- Selecione seu estado civil
- Indique o número de dependentes

### Passo 2: Dados Financeiros
- Informe sua renda bruta mensal
- Insira sua renda líquida mensal
- Declare seus gastos mensais fixos
- Especifique o valor do empréstimo desejado
- Escolha o prazo de pagamento em meses

### Passo 3: Dados Profissionais
- Selecione seu tipo de emprego (CLT, Autônomo, Funcionário Público, Aposentado)
- Informe há quantos meses está no emprego atual
- Digite o nome do seu empregador ou empresa

### Passo 4: Resultado
- Visualize o resultado da análise
- Confira os detalhes do empréstimo aprovado
- Baixe o relatório em PDF com todos os detalhes

## 🔧 API Endpoints

### Health Check
```
GET /api/health
```
Verifica se a API está funcionando.

### Avaliação de Empréstimo
```
POST /api/loan/evaluate
```
Avalia a elegibilidade para empréstimo baseado nos dados fornecidos.

### Geração de PDF
```
POST /api/loan/generate-pdf
```
Gera relatório em PDF com os resultados da análise.

Para documentação completa da API, consulte [docs/API.md](docs/API.md).

## 🧮 Algoritmo de Avaliação

### Critérios de Elegibilidade
1. **Idade**: Entre 18 e 70 anos
2. **Renda Mínima**: MT 25.000,00 (aproximadamente $400 USD)
3. **Tempo de Emprego**: Mínimo 6 meses (CLT) ou 12 meses (outros)
4. **Comprometimento de Renda**: Máximo 30% da renda líquida

### Cálculo do Score
O score é calculado considerando:
- **Idade** (20%): Faixa etária ideal entre 25-55 anos
- **Renda** (30%): Quanto maior a renda, melhor o score
- **Estabilidade Profissional** (25%): Tempo no emprego atual
- **Comprometimento** (25%): Relação entre gastos e renda

### Determinação da Taxa de Juros
- **Score 750-850**: 8-12% ao ano
- **Score 650-749**: 12-18% ao ano
- **Score 550-649**: 18-25% ao ano
- **Score abaixo de 550**: Empréstimo negado

## 🇲🇿 Adaptação para Moçambique

### Valores de Referência
- **Renda Mínima**: MT 25.000 (baseado no salário mínimo moçambicano)
- **Valor Mínimo de Empréstimo**: MT 125.000
- **Valor Máximo de Empréstimo**: MT 25.000.000
- **Moeda**: Metical Moçambicano (MZN)

### Contexto Econômico
- Taxas de juros adaptadas ao mercado financeiro moçambicano
- Critérios de elegibilidade baseados na realidade econômica local
- Formatação de valores em conformidade com padrões locais

## 🎨 Design e UX

### Princípios de Design
- **Simplicidade**: Interface limpa e intuitiva
- **Responsividade**: Funciona em desktop, tablet e mobile
- **Acessibilidade**: Cores contrastantes e navegação por teclado
- **Feedback Visual**: Indicadores de progresso e validação em tempo real

### Paleta de Cores
- **Primária**: Azul (#3B82F6) - Confiança e profissionalismo
- **Secundária**: Verde (#10B981) - Aprovação e sucesso
- **Alerta**: Vermelho (#EF4444) - Erros e negações
- **Neutro**: Cinza (#6B7280) - Textos e elementos secundários

## 🧪 Testes

### Casos de Teste Implementados
- Validação de CPF inválido
- Verificação de campos obrigatórios
- Teste de limites de renda e idade
- Validação de dados financeiros
- Geração de PDF com dados válidos

### Como Executar os Testes
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 🔒 Segurança

### Medidas Implementadas
- **Validação de Entrada**: Todos os dados são validados no frontend e backend
- **Sanitização**: Prevenção contra XSS e injection attacks
- **CORS**: Configurado para aceitar apenas origens autorizadas
- **Helmet**: Headers de segurança configurados
- **Rate Limiting**: Proteção contra spam de requisições

## 📈 Melhorias Futuras

### Funcionalidades Planejadas
- [ ] Integração com bureau de crédito real
- [ ] Sistema de autenticação de usuários
- [ ] Histórico de simulações
- [ ] Comparação entre diferentes produtos
- [ ] Notificações por email
- [ ] Dashboard administrativo
- [ ] API para integração com outros sistemas
- [ ] Análise de documentos via OCR
- [ ] Chat bot para suporte
- [ ] Versão mobile nativa

### Melhorias Técnicas
- [ ] Implementação de cache Redis
- [ ] Containerização com Docker
- [ ] CI/CD com GitHub Actions
- [ ] Monitoramento com logs estruturados
- [ ] Testes automatizados E2E
- [ ] Performance optimization
- [ ] Implementação de WebSockets para updates em tempo real

## 🤝 Contribuição

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Diretrizes de Contribuição
- Siga os padrões de código estabelecidos
- Adicione testes para novas funcionalidades
- Atualize a documentação quando necessário
- Use mensagens de commit descritivas

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👨‍💻 Autor

**Seu Nome**
- GitHub: [@seu-usuario](https://github.com/seu-usuario)
- LinkedIn: [Seu Perfil](https://linkedin.com/in/seu-perfil)
- Email: seu.email@exemplo.com

## 🙏 Agradecimentos

- Inspiração em sistemas bancários reais
- Comunidade React.js e Node.js
- Bibliotecas open source utilizadas
- Feedback de usuários e desenvolvedores

---

⭐ Se este projeto foi útil para você, considere dar uma estrela no repositório!

