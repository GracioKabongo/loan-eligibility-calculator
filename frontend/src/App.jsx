import { useState } from 'react'
import { Calculator, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import LoanForm from './components/LoanForm'
import ResultDisplay from './components/ResultDisplay'
import LoadingSpinner from './components/LoadingSpinner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import './App.css'

function App() {
  const [currentStep, setCurrentStep] = useState('form') // 'form', 'loading', 'result'
  const [loanData, setLoanData] = useState(null)
  const [evaluationResult, setEvaluationResult] = useState(null)
  const [error, setError] = useState(null)

  const handleFormSubmit = async (formData) => {
    setCurrentStep('loading')
    setError(null)
    
    try {
      const response = await fetch('http://localhost:5000/api/loan/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      
      const result = await response.json()
      
      if (result.success) {
        setLoanData(formData)
        setEvaluationResult(result.data)
        setCurrentStep('result')
      } else {
        setError(result.message || 'Erro ao processar solicitação')
        setCurrentStep('form')
      }
    } catch (err) {
      setError('Erro de conexão com o servidor')
      setCurrentStep('form')
    }
  }

  const handleNewCalculation = () => {
    setCurrentStep('form')
    setLoanData(null)
    setEvaluationResult(null)
    setError(null)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-6 w-6 text-green-600" />
      case 'denied':
        return <XCircle className="h-6 w-6 text-red-600" />
      case 'manual_analysis':
        return <AlertCircle className="h-6 w-6 text-yellow-600" />
      default:
        return <Calculator className="h-6 w-6 text-blue-600" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Calculator className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">
              Calculadora de Elegibilidade
            </h1>
          </div>
          <p className="text-xl text-gray-600">
            Descubra se você tem direito ao empréstimo e simule suas condições
          </p>
        </div>

        {/* Main Content */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center text-2xl">
              {evaluationResult && getStatusIcon(evaluationResult.evaluation.status)}
              <span className="ml-2">
                {currentStep === 'form' && 'Dados do Solicitante'}
                {currentStep === 'loading' && 'Processando...'}
                {currentStep === 'result' && 'Resultado da Análise'}
              </span>
            </CardTitle>
            <CardDescription className="text-blue-100">
              {currentStep === 'form' && 'Preencha os dados abaixo para avaliar sua elegibilidade'}
              {currentStep === 'loading' && 'Analisando seus dados...'}
              {currentStep === 'result' && 'Confira o resultado da sua solicitação'}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-6">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <XCircle className="h-5 w-5 text-red-600 mr-2" />
                  <span className="text-red-800">{error}</span>
                </div>
              </div>
            )}

            {currentStep === 'form' && (
              <LoanForm onSubmit={handleFormSubmit} />
            )}

            {currentStep === 'loading' && (
              <LoadingSpinner />
            )}

            {currentStep === 'result' && evaluationResult && (
              <ResultDisplay 
                loanData={loanData}
                evaluationResult={evaluationResult}
                onNewCalculation={handleNewCalculation}
              />
            )}
          </CardContent>
        </Card>

        {/* Features */}
        {currentStep === 'form' && (
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <Card className="text-center">
              <CardContent className="p-6">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Análise Rápida</h3>
                <p className="text-gray-600">
                  Resultado em segundos com base em critérios bancários reais
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <FileText className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Relatório PDF</h3>
                <p className="text-gray-600">
                  Baixe um relatório completo com todos os detalhes da análise
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <Calculator className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Simulação Precisa</h3>
                <p className="text-gray-600">
                  Cálculos baseados em taxas e critérios do mercado financeiro
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500">
          <p>
            © 2025 Calculadora de Elegibilidade de Empréstimo. 
            Este é um projeto de demonstração.
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App

