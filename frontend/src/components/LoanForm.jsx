import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { User, DollarSign, Briefcase, Calculator } from 'lucide-react'

const LoanForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    // Personal data
    fullName: '',
    bi: '',
    birthDate: '',
    maritalStatus: '',
    dependents: 0,
    
    // Financial data
    grossIncome: '',
    netIncome: '',
    monthlyExpenses: '',
    requestedAmount: '',
    desiredTerm: 12,
    
    // Professional data
    employmentType: '',
    timeInCurrentJob: '',
    employer: ''
  })

  const [errors, setErrors] = useState({})
  const [currentTab, setCurrentTab] = useState('personal')

  const formatBI = (value) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 9) {
      return numbers
    }
    return value
  }

  const formatCurrency = (value) => {
    const numbers = value.replace(/\D/g, '')
    const amount = parseFloat(numbers) / 100
    return amount.toLocaleString('pt-MZ', {
      style: 'currency',
      currency: 'MZN'
    })
  }

  const parseCurrency = (value) => {
    return parseFloat(value.replace(/[^\d,]/g, '').replace(',', '.')) || 0
  }

  const handleInputChange = (field, value) => {
    let formattedValue = value

    if (field === 'bi') {
      formattedValue = formatBI(value)
    } else if (['grossIncome', 'netIncome', 'monthlyExpenses', 'requestedAmount'].includes(field)) {
      formattedValue = formatCurrency(value)
    }

    setFormData(prev => ({
      ...prev,
      [field]: formattedValue
    }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    // Basic validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Nome completo é obrigatório'
    }

    if (!formData.bi.trim()) {
      newErrors.bi = 'BI é obrigatório'
    } else if (formData.bi.length !== 9) {
      newErrors.bi = 'BI deve conter exatamente 9 dígitos'
    }

    if (!formData.birthDate) {
      newErrors.birthDate = 'Data de nascimento é obrigatória'
    } else {
      const age = new Date().getFullYear() - new Date(formData.birthDate).getFullYear()
      if (age < 18) {
        newErrors.birthDate = 'Idade mínima é 18 anos'
      }
    }

    if (!formData.maritalStatus) {
      newErrors.maritalStatus = 'Estado civil é obrigatório'
    }

    // Financial data validation
    const grossIncome = parseCurrency(formData.grossIncome)
    const netIncome = parseCurrency(formData.netIncome)
    const monthlyExpenses = parseCurrency(formData.monthlyExpenses)
    const requestedAmount = parseCurrency(formData.requestedAmount)

    if (!formData.grossIncome || grossIncome <= 0) {
      newErrors.grossIncome = 'Renda bruta é obrigatória'
    }

    if (!formData.netIncome || netIncome <= 0) {
      newErrors.netIncome = 'Renda líquida é obrigatória'
    } else if (netIncome > grossIncome) {
      newErrors.netIncome = 'Renda líquida não pode ser maior que a bruta'
    }

    if (monthlyExpenses < 0) {
      newErrors.monthlyExpenses = 'Gastos não podem ser negativos'
    } else if (monthlyExpenses > netIncome) {
      newErrors.monthlyExpenses = 'Gastos não podem ser maiores que a renda líquida'
    }

    if (!formData.requestedAmount || requestedAmount <= 0) {
      newErrors.requestedAmount = 'Valor solicitado é obrigatório'
    }

    if (formData.desiredTerm < 6 || formData.desiredTerm > 360) {
      newErrors.desiredTerm = 'Prazo deve ser entre 6 e 360 meses'
    }

    // Professional data validation
    if (!formData.employmentType) {
      newErrors.employmentType = 'Tipo de emprego é obrigatório'
    }

    if (!formData.timeInCurrentJob || formData.timeInCurrentJob < 0) {
      newErrors.timeInCurrentJob = 'Tempo no emprego é obrigatório'
    }

    if (!formData.employer.trim()) {
      newErrors.employer = 'Nome do empregador é obrigatório'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (validateForm()) {
      const submitData = {
        ...formData,
        grossIncome: parseCurrency(formData.grossIncome),
        netIncome: parseCurrency(formData.netIncome),
        monthlyExpenses: parseCurrency(formData.monthlyExpenses),
        requestedAmount: parseCurrency(formData.requestedAmount),
        dependents: parseInt(formData.dependents),
        timeInCurrentJob: parseInt(formData.timeInCurrentJob),
        desiredTerm: parseInt(formData.desiredTerm)
      }
      
      onSubmit(submitData)
    }
  }

  const canProceedToNext = (tab) => {
    switch (tab) {
      case 'personal':
        return formData.fullName && formData.bi && formData.birthDate && formData.maritalStatus
      case 'financial':
        return formData.grossIncome && formData.netIncome && formData.requestedAmount
      case 'professional':
        return formData.employmentType && formData.timeInCurrentJob && formData.employer
      default:
        return false
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="personal" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Pessoais
          </TabsTrigger>
          <TabsTrigger value="financial" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Financeiros
          </TabsTrigger>
          <TabsTrigger value="professional" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Profissionais
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Dados Pessoais
              </CardTitle>
              <CardDescription>
                Informe seus dados pessoais básicos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Nome Completo *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    placeholder="Digite seu nome completo"
                    className={errors.fullName ? 'border-red-500' : ''}
                  />
                  {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <Label htmlFor="bi">Bilhete de Identidade (BI) *</Label>
                  <Input
                    id="bi"
                    value={formData.bi}
                    onChange={(e) => handleInputChange('bi', e.target.value)}
                    placeholder="123456789"
                    maxLength={9}
                    className={errors.bi ? 'border-red-500' : ''}
                  />
                  {errors.bi && <p className="text-red-500 text-sm mt-1">{errors.bi}</p>}
                </div>

                <div>
                  <Label htmlFor="birthDate">Data de Nascimento *</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => handleInputChange('birthDate', e.target.value)}
                    className={errors.birthDate ? 'border-red-500' : ''}
                  />
                  {errors.birthDate && <p className="text-red-500 text-sm mt-1">{errors.birthDate}</p>}
                </div>

                <div>
                  <Label htmlFor="maritalStatus">Estado Civil *</Label>
                  <Select value={formData.maritalStatus} onValueChange={(value) => handleInputChange('maritalStatus', value)}>
                    <SelectTrigger className={errors.maritalStatus ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Solteiro(a)</SelectItem>
                      <SelectItem value="married">Casado(a)</SelectItem>
                      <SelectItem value="divorced">Divorciado(a)</SelectItem>
                      <SelectItem value="widowed">Viúvo(a)</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.maritalStatus && <p className="text-red-500 text-sm mt-1">{errors.maritalStatus}</p>}
                </div>

                <div>
                  <Label htmlFor="dependents">Número de Dependentes</Label>
                  <Input
                    id="dependents"
                    type="number"
                    min="0"
                    max="20"
                    value={formData.dependents}
                    onChange={(e) => handleInputChange('dependents', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  type="button" 
                  onClick={() => setCurrentTab('financial')}
                  disabled={!canProceedToNext('personal')}
                >
                  Próximo: Dados Financeiros
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Dados Financeiros
              </CardTitle>
              <CardDescription>
                Informe sua situação financeira atual
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="grossIncome">Renda Bruta Mensal *</Label>
                  <Input
                    id="grossIncome"
                    value={formData.grossIncome}
                    onChange={(e) => handleInputChange('grossIncome', e.target.value)}
                    placeholder="MT 0,00"
                    className={errors.grossIncome ? 'border-red-500' : ''}
                  />
                  {errors.grossIncome && <p className="text-red-500 text-sm mt-1">{errors.grossIncome}</p>}
                </div>

                <div>
                  <Label htmlFor="netIncome">Renda Líquida Mensal *</Label>
                  <Input
                    id="netIncome"
                    value={formData.netIncome}
                    onChange={(e) => handleInputChange('netIncome', e.target.value)}
                    placeholder="MT 0,00"
                    className={errors.netIncome ? 'border-red-500' : ''}
                  />
                  {errors.netIncome && <p className="text-red-500 text-sm mt-1">{errors.netIncome}</p>}
                </div>

                <div>
                  <Label htmlFor="monthlyExpenses">Gastos Mensais Fixos</Label>
                  <Input
                    id="monthlyExpenses"
                    value={formData.monthlyExpenses}
                    onChange={(e) => handleInputChange('monthlyExpenses', e.target.value)}
                    placeholder="MT 0,00"
                    className={errors.monthlyExpenses ? 'border-red-500' : ''}
                  />
                  {errors.monthlyExpenses && <p className="text-red-500 text-sm mt-1">{errors.monthlyExpenses}</p>}
                </div>

                <div>
                  <Label htmlFor="requestedAmount">Valor Solicitado *</Label>
                  <Input
                    id="requestedAmount"
                    value={formData.requestedAmount}
                    onChange={(e) => handleInputChange('requestedAmount', e.target.value)}
                    placeholder="MT 0,00"
                    className={errors.requestedAmount ? 'border-red-500' : ''}
                  />
                  {errors.requestedAmount && <p className="text-red-500 text-sm mt-1">{errors.requestedAmount}</p>}
                </div>

                <div>
                  <Label htmlFor="desiredTerm">Prazo Desejado (meses) *</Label>
                  <Input
                    id="desiredTerm"
                    type="number"
                    min="6"
                    max="360"
                    value={formData.desiredTerm}
                    onChange={(e) => handleInputChange('desiredTerm', e.target.value)}
                    className={errors.desiredTerm ? 'border-red-500' : ''}
                  />
                  {errors.desiredTerm && <p className="text-red-500 text-sm mt-1">{errors.desiredTerm}</p>}
                </div>
              </div>

              <div className="flex justify-between">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setCurrentTab('personal')}
                >
                  Voltar
                </Button>
                <Button 
                  type="button" 
                  onClick={() => setCurrentTab('professional')}
                  disabled={!canProceedToNext('financial')}
                >
                  Próximo: Dados Profissionais
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="professional" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Dados Profissionais
              </CardTitle>
              <CardDescription>
                Informe sua situação profissional atual
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employmentType">Tipo de Emprego *</Label>
                  <Select value={formData.employmentType} onValueChange={(value) => handleInputChange('employmentType', value)}>
                    <SelectTrigger className={errors.employmentType ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clt">CLT</SelectItem>
                      <SelectItem value="autonomous">Autônomo</SelectItem>
                      <SelectItem value="public_servant">Funcionário Público</SelectItem>
                      <SelectItem value="retired">Aposentado</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.employmentType && <p className="text-red-500 text-sm mt-1">{errors.employmentType}</p>}
                </div>

                <div>
                  <Label htmlFor="timeInCurrentJob">Tempo no Emprego Atual (meses) *</Label>
                  <Input
                    id="timeInCurrentJob"
                    type="number"
                    min="0"
                    value={formData.timeInCurrentJob}
                    onChange={(e) => handleInputChange('timeInCurrentJob', e.target.value)}
                    placeholder="0"
                    className={errors.timeInCurrentJob ? 'border-red-500' : ''}
                  />
                  {errors.timeInCurrentJob && <p className="text-red-500 text-sm mt-1">{errors.timeInCurrentJob}</p>}
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="employer">Empregador/Empresa *</Label>
                  <Input
                    id="employer"
                    value={formData.employer}
                    onChange={(e) => handleInputChange('employer', e.target.value)}
                    placeholder="Nome da empresa ou empregador"
                    className={errors.employer ? 'border-red-500' : ''}
                  />
                  {errors.employer && <p className="text-red-500 text-sm mt-1">{errors.employer}</p>}
                </div>
              </div>

              <div className="flex justify-between">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setCurrentTab('financial')}
                >
                  Voltar
                </Button>
                <Button 
                  type="submit"
                  className="flex items-center gap-2"
                  disabled={!canProceedToNext('professional')}
                >
                  <Calculator className="h-4 w-4" />
                  Calcular Elegibilidade
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  )
}

export default LoanForm

