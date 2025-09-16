// 資料匯入匯出系統類型定義

// 支援的檔案格式
export enum FileFormat {
  CSV = 'csv',
  EXCEL = 'excel',
  JSON = 'json',
  XML = 'xml',
  EDI = 'edi'
}

// 資料類型
export enum DataType {
  VESSEL = 'vessel',           // 船舶資料
  BERTH = 'berth',             // 泊位資料
  SCHEDULE = 'schedule',       // 排程資料
  STAFF = 'staff',             // 人員資料
  WEATHER = 'weather',         // 天氣資料
  FINANCIAL = 'financial',     // 財務資料
  CARGO = 'cargo',             // 貨物資料
  AGENT = 'agent'              // 代理商資料
}

// 匯入狀態
export enum ImportStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

// 匯入錄紀錄
export interface ImportRecord {
  id: string;
  fileName: string;
  fileFormat: FileFormat;
  dataType: DataType;
  fileSize: number;           // 檔案大小(bytes)
  status: ImportStatus;

  // 處理統計
  totalRows: number;
  processedRows: number;
  successRows: number;
  failedRows: number;
  skippedRows: number;

  // 時間記錄
  uploadedAt: string;
  startedAt?: string;
  completedAt?: string;

  // 處理結果
  errors: ImportError[];
  warnings: ImportWarning[];
  summary: ImportSummary;

  // 使用者資訊
  uploadedBy: string;

  // 設定選項
  options: ImportOptions;
}

// 匯入錯誤
export interface ImportError {
  row: number;
  column?: string;
  field?: string;
  value?: any;
  errorType: 'validation' | 'format' | 'constraint' | 'system';
  message: string;
  severity: 'error' | 'warning';
}

// 匯入警告
export interface ImportWarning {
  row: number;
  column?: string;
  field?: string;
  value?: any;
  message: string;
  suggestion?: string;
}

// 匯入摘要
export interface ImportSummary {
  dataType: DataType;
  newRecords: number;
  updatedRecords: number;
  duplicatesFound: number;
  invalidRecords: number;

  // 欄位統計
  fieldStats: {
    fieldName: string;
    filledCount: number;
    emptyCount: number;
    invalidCount: number;
    uniqueValues?: number;
  }[];

  // 處理時間
  processingTimeMs: number;
  avgRowProcessingTime: number;
}

// 匯入選項
export interface ImportOptions {
  // 處理選項
  skipHeader: boolean;
  batchSize: number;
  validateOnly: boolean;      // 僅驗證不匯入

  // 重複處理
  duplicateHandling: 'skip' | 'update' | 'error';
  duplicateFields: string[];  // 用於判斷重複的欄位

  // 欄位映射
  fieldMapping: Record<string, string>; // 檔案欄位 -> 系統欄位

  // 預設值
  defaultValues: Record<string, any>;

  // 驗證規則
  validationRules: ValidationRule[];

  // 其他選項
  encoding?: string;          // 檔案編碼
  delimiter?: string;         // CSV分隔符號
  dateFormat?: string;        // 日期格式

  // 通知設定
  notifyOnCompletion: boolean;
  notifyOnError: boolean;
}

// 驗證規則
export interface ValidationRule {
  field: string;
  type: 'required' | 'format' | 'range' | 'enum' | 'custom';

  // 格式驗證
  pattern?: string;          // 正則表達式
  format?: 'email' | 'phone' | 'date' | 'number' | 'url' | 'imo';

  // 範圍驗證
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;

  // 枚舉驗證
  allowedValues?: any[];

  // 自訂驗證
  customValidator?: string;   // 自訂驗證函數名稱

  // 錯誤訊息
  errorMessage?: string;

  // 是否警告而非錯誤
  isWarning?: boolean;
}

// 匯出請求
export interface ExportRequest {
  id: string;
  dataType: DataType;
  format: FileFormat;
  fileName: string;

  // 匯出範圍
  dateRange?: {
    startDate: string;
    endDate: string;
  };

  // 篩選條件
  filters: ExportFilter[];

  // 欄位選擇
  includeFields: string[];
  excludeFields?: string[];

  // 排序
  sortBy?: {
    field: string;
    order: 'asc' | 'desc';
  }[];

  // 格式選項
  options: ExportOptions;

  // 請求資訊
  requestedBy: string;
  requestedAt: string;

  // 狀態
  status: ExportStatus;
  completedAt?: string;
  downloadUrl?: string;
  expiresAt?: string;        // 下載連結過期時間
}

// 匯出篩選器
export interface ExportFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not_in' | 'contains' | 'starts_with' | 'ends_with';
  value: any;
  values?: any[];            // 用於 in/not_in 操作
}

// 匯出選項
export interface ExportOptions {
  // 格式設定
  includeHeaders: boolean;
  encoding: string;
  delimiter?: string;        // CSV分隔符號
  dateFormat: string;
  timeFormat: string;

  // 資料處理
  includeDeleted: boolean;
  includeInactive: boolean;
  flattenNested: boolean;    // 是否展平嵌套物件

  // 檔案選項
  compression?: 'zip' | 'gzip';
  splitLargeFiles?: boolean; // 分割大檔案
  maxFileSize?: number;      // 最大檔案大小(MB)

  // 安全選項
  maskSensitiveData: boolean;
  sensitiveFields: string[];
}

// 匯出狀態
export enum ExportStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired'
}

// 資料模板
export interface DataTemplate {
  id: string;
  name: string;
  dataType: DataType;
  description: string;

  // 欄位定義
  fields: TemplateField[];

  // 範例資料
  sampleData: any[];

  // 驗證規則
  validationRules: ValidationRule[];

  // 模板資訊
  version: string;
  createdBy: string;
  createdAt: string;
  lastUpdated: string;
  isActive: boolean;
}

// 模板欄位
export interface TemplateField {
  name: string;
  displayName: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'enum';
  description: string;
  required: boolean;

  // 格式資訊
  format?: string;
  pattern?: string;

  // 範圍限制
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;

  // 枚舉值
  enumValues?: { value: any; label: string }[];

  // 範例值
  example?: any;

  // 排序
  order: number;
}

// 批次作業
export interface BatchOperation {
  id: string;
  type: 'import' | 'export' | 'sync';
  name: string;
  description?: string;

  // 作業配置
  operations: BatchOperationItem[];

  // 執行設定
  executeImmediately: boolean;
  scheduledAt?: string;
  retryOnFailure: boolean;
  maxRetries: number;

  // 狀態追蹤
  status: BatchStatus;
  currentOperation?: number;
  progress: number;          // 0-100

  // 結果統計
  totalOperations: number;
  completedOperations: number;
  failedOperations: number;
  skippedOperations: number;

  // 時間記錄
  startedAt?: string;
  completedAt?: string;
  estimatedCompletion?: string;

  // 錯誤處理
  errors: BatchError[];

  // 使用者資訊
  createdBy: string;
  createdAt: string;
}

// 批次作業項目
export interface BatchOperationItem {
  id: string;
  type: 'import' | 'export';
  name: string;

  // 匯入作業
  importConfig?: {
    filePath: string;
    dataType: DataType;
    options: ImportOptions;
  };

  // 匯出作業
  exportConfig?: {
    dataType: DataType;
    format: FileFormat;
    filters: ExportFilter[];
    options: ExportOptions;
  };

  // 執行順序
  order: number;
  dependsOn?: string[];      // 依賴的前置作業ID

  // 狀態
  status: BatchItemStatus;
  startedAt?: string;
  completedAt?: string;
  error?: string;

  // 結果
  result?: any;
}

// 批次狀態
export enum BatchStatus {
  CREATED = 'created',
  QUEUED = 'queued',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

// 批次項目狀態
export enum BatchItemStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SKIPPED = 'skipped'
}

// 批次錯誤
export interface BatchError {
  operationId: string;
  operationName: string;
  errorMessage: string;
  errorCode?: string;
  timestamp: string;
  canRetry: boolean;
}

// 資料同步設定
export interface SyncConfiguration {
  id: string;
  name: string;
  description?: string;

  // 來源設定
  source: {
    type: 'database' | 'api' | 'file' | 'ftp' | 'sftp';
    connectionString?: string;
    apiEndpoint?: string;
    filePath?: string;
    credentials?: {
      username?: string;
      password?: string;
      apiKey?: string;
    };
  };

  // 目標設定
  target: {
    dataType: DataType;
    conflictResolution: 'replace' | 'merge' | 'skip';
  };

  // 排程設定
  schedule: {
    enabled: boolean;
    frequency: 'manual' | 'hourly' | 'daily' | 'weekly' | 'monthly';
    cronExpression?: string;
    nextRunTime?: string;
  };

  // 監控設定
  monitoring: {
    enableNotifications: boolean;
    notifyOnSuccess: boolean;
    notifyOnFailure: boolean;
    emailRecipients: string[];
  };

  // 狀態
  isActive: boolean;
  lastSyncAt?: string;
  nextSyncAt?: string;

  // 統計
  totalSyncRuns: number;
  successfulRuns: number;
  failedRuns: number;

  // 建立資訊
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// API 響應格式
export interface ImportResponse {
  success: boolean;
  importId: string;
  message: string;
  estimatedProcessingTime?: number;
}

export interface ExportResponse {
  success: boolean;
  exportId: string;
  message: string;
  estimatedCompletionTime?: number;
}

export interface BatchResponse {
  success: boolean;
  batchId: string;
  message: string;
  scheduledOperations: number;
}

// 檔案上傳進度
export interface UploadProgress {
  fileName: string;
  fileSize: number;
  uploadedBytes: number;
  progress: number;          // 0-100
  speed: number;             // bytes/second
  estimatedTimeRemaining: number; // seconds
}

// 系統限制設定
export interface SystemLimits {
  maxFileSize: number;       // MB
  maxBatchSize: number;      // 每批次最大記錄數
  maxConcurrentImports: number;
  maxConcurrentExports: number;
  fileRetentionDays: number;

  // 允許的檔案格式
  allowedFormats: FileFormat[];

  // 速率限制
  rateLimits: {
    importsPerHour: number;
    exportsPerHour: number;
    apiCallsPerMinute: number;
  };
}