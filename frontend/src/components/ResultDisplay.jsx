import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Download, 
  RefreshCw, 
  DollarSign, 
  Calendar, 
  Percent,
  TrendingUp,
  User,
  Building
} from 'lucide-react'

const ResultDisplay = ({ loanData, evaluationResult, onNewCalculation }) => {
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false)
  
  const { evaluation, summary } = evaluationResult

  const getStatusConfig = (status) => {
    switch (status) {
      case 'approved':
        return {
          icon: <CheckCircle className="h-6 w-6" />,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          badge: 'bg-green-100 text-green-800',
          title: 'EMPRÉSTIMO APROVADO!',
          description: 'Parabéns! Sua solicitação foi aprovada.'
        }
      case 'denied':
        return {
          icon: <XCircle className="h-6 w-6" />,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          badge: 'bg-red-100 text-red-800',
          title: 'EMPRÉSTIMO NEGADO',
          description: 'Infelizmente sua solicitação não foi aprovada.'
        }
      case 'manual_analysis':
        return {
          icon: <AlertCircle className="h-6 w-6" />,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          badge: 'bg-yellow-100 text-yellow-800',
          title: 'ANÁLISE MANUAL NECESSÁRIA',
          description: 'Sua solicitação requer análise adicional.'
        }
      default:
        return {
          icon: <AlertCircle className="h-6 w-6" />,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          badge: 'bg-gray-100 text-gray-800',
          title: 'STATUS INDEFINIDO',
          description: 'Status da análise não identificado.'
        }
    }
  }

  const statusConfig = getStatusConfig(evaluation.status)

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-MZ', {
      style: 'currency',
      currency: 'MZN'
    }).format(value)
  }

  const getScoreColor = (score) => {
    if (score >= 700) return 'text-green-600'
    if (score >= 600) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreProgress = (score) => {
    return ((score - 300) / (850 - 300)) * 100
  }

  const handleDownloadPDF = async () => {
    setIsDownloadingPDF(true)
    
    try {
      const response = await fetch('http://localhost:5000/api/loan/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicationData: loanData,
          evaluation,
          summary
        }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = 'relatorio-emprestimo.pdf'
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert('Erro ao gerar PDF. Tente novamente.')
      }
    } catch (error) {
      alert('Erro de conexão ao gerar PDF.')
    } finally {
      setIsDownloadingPDF(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <Card className={`${statusConfig.bgColor} ${statusConfig.borderColor} border-2`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-3 ${statusConfig.color}`}>
            {statusConfig.icon}
            {statusConfig.title}
          </CardTitle>
          <CardDescription className="text-lg">
            {statusConfig.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Badge className={statusConfig.badge}>
            {evaluation.status === 'approved' && 'Aprovado'}
            {evaluation.status === 'denied' && 'Negado'}
            {evaluation.status === 'manual_analysis' && 'Análise Manual'}
          </Badge>
        </CardContent>
      </Card>

      {/* Main Results */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Loan Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Detalhes do Empréstimo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Valor Solicitado:</span>
                <span className="font-semibold">{formatCurrency(summary.loan.requestedAmount)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Valor Aprovado:</span>
                <span className={`font-semibold ${evaluation.approvedAmount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(evaluation.approvedAmount)}
                </span>
              </div>

              {evaluation.approvedAmount > 0 && (
                <>
                  <Separator />
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Taxa de Juros:</span>
                    <span className="font-semibold">{evaluation.interestRate}% ao ano</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Prazo:</span>
                    <span className="font-semibold">{evaluation.recommendedTerm} meses</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Parcela Mensal:</span>
                    <span className="font-semibold text-lg">{formatCurrency(evaluation.monthlyPayment)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Comprometimento da Renda:</span>
                    <span className={`font-semibold ${evaluation.debtToIncomeRatio > 30 ? 'text-red-600' : 'text-green-600'}`}>
                      {evaluation.debtToIncomeRatio}%
                    </span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Credit Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Score de Crédito
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(evaluation.creditScore)}`}>
                {evaluation.creditScore}
              </div>
              <div className="text-gray-600">de 850 pontos</div>
            </div>
            
            <Progress 
              value={getScoreProgress(evaluation.creditScore)} 
              className="h-3"
            />
            
            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Ruim (300-549)</span>
                <span>Excelente (750-850)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Resumo Financeiro
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-700">Renda</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Bruta:</span>
                  <span>{formatCurrency(summary.financial.grossIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Líquida:</span>
                  <span>{formatCurrency(summary.financial.netIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Disponível:</span>
                  <span className="text-green-600">{formatCurrency(summary.financial.availableIncome)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-gray-700">Gastos</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Mensais:</span>
                  <span>{formatCurrency(summary.financial.monthlyExpenses)}</span>
                </div>
                <div className="flex justify-between">
                  <span>% da Renda:</span>
                  <span>{Math.round((summary.financial.monthlyExpenses / summary.financial.netIncome) * 100)}%</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-gray-700">Perfil</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Idade:</span>
                  <span>{summary.applicant.age} anos</span>
                </div>
                <div className="flex justify-between">
                  <span>Emprego:</span>
                  <span>{summary.applicant.timeInCurrentJob} meses</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reasons and Observations */}
      {evaluation.reasons && evaluation.reasons.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Observações</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {evaluation.reasons.map((reason, index) => (
                <li key={index} className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{reason}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Failed Criteria */}
      {evaluation.failedCriteria && evaluation.failedCriteria.length > 0 && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">Critérios Não Atendidos</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {evaluation.failedCriteria.map((criteria, index) => (
                <li key={index} className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{criteria}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6">
        <Button 
          onClick={handleDownloadPDF}
          disabled={isDownloadingPDF}
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          {isDownloadingPDF ? 'Gerando PDF...' : 'Baixar Relatório PDF'}
        </Button>
        
        <Button 
          variant="outline" 
          onClick={onNewCalculation}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Nova Simulação
        </Button>
      </div>

      {/* Disclaimer */}
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <p className="text-sm text-gray-600 text-center">
            <strong>Importante:</strong> Este é um resultado simulado baseado nos dados informados. 
            Para efetivar o empréstimo, procure uma instituição financeira. 
            As condições finais podem variar conforme análise detalhada do banco.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ResultDisplay

