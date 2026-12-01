export type RiskLevel = 'low' | 'medium' | 'high'
export type RecordSource = 'model' | 'upload'
/** Input accepted by the current FastAPI risk-classification endpoint. */
export interface PredictionInput {
  TransactionID: string
  isFraud: number
}
/** Response returned by FastAPI. */
export interface PredictionResponse {
  TransactionID: string
  Fraud_Probability: number
  Fraud_Percentage: number
  Prediction: number
  Risk_Level: string
  Result: string
  Message: string
  Input_Type: string
}
export interface TxRecord {
  id: string
  idNum: number
  probability: number
  risk: RiskLevel
  source: RecordSource
  createdAt?: number
  input?: PredictionInput
  response?: PredictionResponse
  latencyMs?: number
  line?: number
}
export interface DatasetMeta {
  fileName: string
  fileSize: number
  importedAt: number
  totalRows: number
  validRows: number
  skippedRows: number
  duplicateIds: number
  binaryOnly: boolean
}
export interface Dataset {
  meta: DatasetMeta
  records: TxRecord[]
  issues: string[]
}
