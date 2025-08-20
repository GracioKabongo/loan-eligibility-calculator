import { Loader2, Calculator, TrendingUp, FileText } from 'lucide-react'

const LoadingSpinner = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-6">
      {/* Main spinner */}
      <div className="relative">
        <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
        <Calculator className="h-8 w-8 text-blue-800 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
      </div>
      
      {/* Loading text */}
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-gray-800">
          Analisando sua solicitação...
        </h3>
        <p className="text-gray-600">
          Estamos processando seus dados e calculando sua elegibilidade
        </p>
      </div>
      
      {/* Progress steps */}
      <div className="w-full max-w-md space-y-3">
        <div className="flex items-center space-x-3 text-sm">
          <div className="flex-shrink-0">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <span className="text-gray-700">Validando dados pessoais</span>
        </div>
        
        <div className="flex items-center space-x-3 text-sm">
          <div className="flex-shrink-0">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center animate-pulse">
              <TrendingUp className="w-3 h-3 text-white" />
            </div>
          </div>
          <span className="text-gray-700">Calculando score de crédito</span>
        </div>
        
        <div className="flex items-center space-x-3 text-sm">
          <div className="flex-shrink-0">
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
              <Calculator className="w-3 h-3 text-gray-600" />
            </div>
          </div>
          <span className="text-gray-500">Avaliando capacidade de pagamento</span>
        </div>
        
        <div className="flex items-center space-x-3 text-sm">
          <div className="flex-shrink-0">
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
              <FileText className="w-3 h-3 text-gray-600" />
            </div>
          </div>
          <span className="text-gray-500">Gerando relatório final</span>
        </div>
      </div>
      
      {/* Loading bar */}
      <div className="w-full max-w-md">
        <div className="bg-gray-200 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>
      </div>
      
      {/* Tips */}
      <div className="text-center text-sm text-gray-500 max-w-md">
        <p>
          💡 <strong>Dica:</strong> Mantenha seus dados atualizados para obter 
          uma análise mais precisa da sua elegibilidade.
        </p>
      </div>
    </div>
  )
}

export default LoadingSpinner

