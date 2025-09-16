// 資料匯入匯出服務

import {
  FileFormat,
  DataType,
  ImportRecord,
  ImportStatus,
  ExportRequest,
  ExportStatus,
  ImportOptions,
  ExportOptions,
  DataTemplate,
  BatchOperation,
  BatchStatus,
  ImportError,
  ValidationRule,
  UploadProgress
} from '@/types/data-exchange';

// 模擬的資料模板
export const dataTemplates: Record<DataType, DataTemplate> = {
  [DataType.VESSEL]: {
    id: 'vessel_template_v1',
    name: '船舶資料模板',
    dataType: DataType.VESSEL,
    description: '包含船舶基本資訊、尺寸、代理商等資料',
    fields: [
      {
        name: 'vesselCode',
        displayName: '船舶代碼',
        type: 'string',
        description: '唯一的船舶識別代碼',
        required: true,
        pattern: '^[A-Z0-9/-]+$',
        example: '623989/0013',
        order: 1
      },
      {
        name: 'vesselName',
        displayName: '船舶名稱(中文)',
        type: 'string',
        description: '船舶中文名稱',
        required: true,
        maxLength: 50,
        example: '明亮7號',
        order: 2
      },
      {
        name: 'vesselNameEn',
        displayName: '船舶名稱(英文)',
        type: 'string',
        description: '船舶英文名稱',
        required: false,
        maxLength: 50,
        example: 'BRIGHT VII',
        order: 3
      },
      {
        name: 'imo',
        displayName: 'IMO號碼',
        type: 'string',
        description: '國際海事組織船舶識別號',
        required: false,
        pattern: '^(IMO)?[0-9]{7}$',
        example: '9896440',
        order: 4
      },
      {
        name: 'vesselType',
        displayName: '船舶類型',
        type: 'enum',
        description: '船舶的分類類型',
        required: true,
        enumValues: [
          { value: '液化天然氣', label: '液化天然氣船' },
          { value: '貨櫃', label: '貨櫃船' },
          { value: '工作船', label: '工作船' },
          { value: '遊艇', label: '遊艇' },
          { value: '自用動力帆船', label: '自用動力帆船' }
        ],
        example: '液化天然氣',
        order: 5
      },
      {
        name: 'dimensions',
        displayName: '船舶尺寸',
        type: 'string',
        description: '長度m/噸位格式',
        required: true,
        pattern: '^[0-9.]+m/[0-9.]+$',
        example: '293m/115466',
        order: 6
      },
      {
        name: 'agent',
        displayName: '代理商',
        type: 'string',
        description: '船舶代理商資訊',
        required: true,
        maxLength: 100,
        example: '1228-經偉船務公司',
        order: 7
      },
      {
        name: 'eta',
        displayName: '預計到港時間',
        type: 'date',
        description: '預計抵達時間',
        required: true,
        format: 'YY/MM/DD HH:mm',
        example: '114/09/02 07:00',
        order: 8
      }
    ],
    sampleData: [
      {
        vesselCode: '623989/0013',
        vesselName: '明亮7號',
        vesselNameEn: 'BRIGHT VII',
        imo: '928110',
        vesselType: '工作船',
        dimensions: '14m/20',
        agent: '1017-明亮運輸船業',
        eta: '114/08/18 16:00'
      },
      {
        vesselCode: '613029/0004',
        vesselName: '斯里達邁',
        vesselNameEn: 'SERI DAMAI',
        imo: '9896440',
        vesselType: '液化天然氣',
        dimensions: '293m/115466',
        agent: '1228-經偉船務公司',
        eta: '114/09/02 07:00'
      }
    ],
    validationRules: [
      {
        field: 'vesselCode',
        type: 'required',
        errorMessage: '船舶代碼為必填欄位'
      },
      {
        field: 'vesselCode',
        type: 'format',
        pattern: '^[A-Z0-9/-]+$',
        errorMessage: '船舶代碼格式不正確，應包含大寫字母、數字、橫線和斜線'
      },
      {
        field: 'imo',
        type: 'format',
        pattern: '^[0-9]{7}$|^IMO[0-9]{7}$',
        errorMessage: 'IMO號碼應為7位數字或IMO+7位數字',
        isWarning: true
      },
      {
        field: 'eta',
        type: 'format',
        format: 'date',
        errorMessage: '日期格式應為 YY/MM/DD HH:mm'
      }
    ],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },

  [DataType.BERTH]: {
    id: 'berth_template_v1',
    name: '泊位資料模板',
    dataType: DataType.BERTH,
    description: '港口泊位基本資訊與設施配置',
    fields: [
      {
        name: 'berthCode',
        displayName: '泊位代碼',
        type: 'string',
        description: '泊位唯一識別代碼',
        required: true,
        example: '8201',
        order: 1
      },
      {
        name: 'berthName',
        displayName: '泊位名稱',
        type: 'string',
        description: '泊位名稱',
        required: true,
        example: '第一號碼頭',
        order: 2
      },
      {
        name: 'portId',
        displayName: '所屬港口',
        type: 'enum',
        description: '泊位所屬的港口',
        required: true,
        enumValues: [
          { value: 'kaohsiung', label: '高雄港' },
          { value: 'keelung', label: '基隆港' },
          { value: 'taichung', label: '台中港' },
          { value: 'taipei', label: '台北港' }
        ],
        example: 'kaohsiung',
        order: 3
      }
    ],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },

  [DataType.STAFF]: {
    id: 'staff_template_v1',
    name: '人員資料模板',
    dataType: DataType.STAFF,
    description: '港口作業人員基本資訊',
    fields: [
      {
        name: 'employeeId',
        displayName: '員工編號',
        type: 'string',
        description: '員工唯一識別編號',
        required: true,
        example: 'EMP001',
        order: 1
      },
      {
        name: 'name',
        displayName: '姓名',
        type: 'string',
        description: '員工姓名',
        required: true,
        example: '王小明',
        order: 2
      },
      {
        name: 'staffType',
        displayName: '人員類型',
        type: 'enum',
        description: '人員專業分類',
        required: true,
        enumValues: [
          { value: 'crane_operator', label: '吊車司機' },
          { value: 'tally_supervisor', label: '理貨領班' },
          { value: 'tally_clerk_shipside', label: '理貨人員(船上)' },
          { value: 'tally_clerk_dockside', label: '理貨人員(船邊)' },
          { value: 'lashing_worker', label: '解Lashing工人' },
          { value: 'dock_security', label: 'Dock Security' },
          { value: 'dock_man', label: 'dock man' }
        ],
        example: 'crane_operator',
        order: 3
      }
    ],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },

  // 其他資料類型的預設模板
  [DataType.SCHEDULE]: {
    id: 'schedule_template_v1',
    name: '排程資料模板',
    dataType: DataType.SCHEDULE,
    description: '船舶排程資訊',
    fields: [],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },
  [DataType.WEATHER]: {
    id: 'weather_template_v1',
    name: '天氣資料模板',
    dataType: DataType.WEATHER,
    description: '天氣預報資訊',
    fields: [],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },
  [DataType.FINANCIAL]: {
    id: 'financial_template_v1',
    name: '財務資料模板',
    dataType: DataType.FINANCIAL,
    description: '財務與成本資訊',
    fields: [],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },
  [DataType.CARGO]: {
    id: 'cargo_template_v1',
    name: '貨物資料模板',
    dataType: DataType.CARGO,
    description: '貨物資訊',
    fields: [],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  },
  [DataType.AGENT]: {
    id: 'agent_template_v1',
    name: '代理商資料模板',
    dataType: DataType.AGENT,
    description: '船舶代理商資訊',
    fields: [],
    sampleData: [],
    validationRules: [],
    version: '1.0',
    createdBy: 'system',
    createdAt: '2024-01-01T00:00:00Z',
    lastUpdated: '2024-01-01T00:00:00Z',
    isActive: true
  }
};

// 預設匯入選項
export const defaultImportOptions: ImportOptions = {
  skipHeader: true,
  batchSize: 100,
  validateOnly: false,
  duplicateHandling: 'skip',
  duplicateFields: ['vesselCode'],
  fieldMapping: {},
  defaultValues: {},
  validationRules: [],
  encoding: 'UTF-8',
  delimiter: ',',
  dateFormat: 'YY/MM/DD HH:mm',
  notifyOnCompletion: true,
  notifyOnError: true
};

// 預設匯出選項
export const defaultExportOptions: ExportOptions = {
  includeHeaders: true,
  encoding: 'UTF-8',
  delimiter: ',',
  dateFormat: 'YYYY-MM-DD',
  timeFormat: 'HH:mm:ss',
  includeDeleted: false,
  includeInactive: false,
  flattenNested: true,
  maskSensitiveData: false,
  sensitiveFields: []
};

// 驗證檔案格式
export const validateFile = (file: File, allowedFormats: FileFormat[]): { valid: boolean; error?: string } => {
  const fileExtension = file.name.toLowerCase().split('.').pop();
  const formatMap: Record<string, FileFormat> = {
    'csv': FileFormat.CSV,
    'xlsx': FileFormat.EXCEL,
    'xls': FileFormat.EXCEL,
    'json': FileFormat.JSON,
    'xml': FileFormat.XML,
    'edi': FileFormat.EDI
  };

  const detectedFormat = formatMap[fileExtension || ''];

  if (!detectedFormat) {
    return { valid: false, error: '不支援的檔案格式' };
  }

  if (!allowedFormats.includes(detectedFormat)) {
    return { valid: false, error: `此資料類型不支援 ${detectedFormat.toUpperCase()} 格式` };
  }

  // 檢查檔案大小 (50MB 限制)
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: '檔案大小超過 50MB 限制' };
  }

  return { valid: true };
};

// 模擬檔案上傳
export const uploadFile = (
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const fileId = `upload_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    let uploadedBytes = 0;
    const totalBytes = file.size;
    const chunkSize = Math.max(1024, Math.min(totalBytes / 50, 64 * 1024)); // 動態chunk大小

    const uploadChunk = () => {
      const remainingBytes = totalBytes - uploadedBytes;
      const currentChunk = Math.min(chunkSize, remainingBytes);
      uploadedBytes += currentChunk;

      const progress = (uploadedBytes / totalBytes) * 100;
      const speed = chunkSize * 10; // 模擬速度
      const estimatedTimeRemaining = (totalBytes - uploadedBytes) / speed;

      if (onProgress) {
        onProgress({
          fileName: file.name,
          fileSize: totalBytes,
          uploadedBytes,
          progress,
          speed,
          estimatedTimeRemaining
        });
      }

      if (uploadedBytes >= totalBytes) {
        // 上傳完成
        setTimeout(() => resolve(fileId), 100);
      } else {
        // 繼續上傳
        setTimeout(uploadChunk, 50); // 模擬網路延遲
      }
    };

    // 開始上傳
    setTimeout(uploadChunk, 10);
  });
};

// 執行資料匯入
export const importData = async (
  fileId: string,
  dataType: DataType,
  options: ImportOptions
): Promise<ImportRecord> => {
  const importId = `import_${Date.now()}_${Math.random().toString(36).substring(2)}`;

  // 模擬匯入處理
  const mockImportRecord: ImportRecord = {
    id: importId,
    fileName: `mock_${dataType}_data.csv`,
    fileFormat: FileFormat.CSV,
    dataType,
    fileSize: Math.random() * 1024 * 1024, // 隨機檔案大小
    status: ImportStatus.PROCESSING,
    totalRows: 0,
    processedRows: 0,
    successRows: 0,
    failedRows: 0,
    skippedRows: 0,
    uploadedAt: new Date().toISOString(),
    startedAt: new Date().toISOString(),
    errors: [],
    warnings: [],
    summary: {
      dataType,
      newRecords: 0,
      updatedRecords: 0,
      duplicatesFound: 0,
      invalidRecords: 0,
      fieldStats: [],
      processingTimeMs: 0,
      avgRowProcessingTime: 0
    },
    uploadedBy: 'current_user',
    options
  };

  // 模擬異步處理
  setTimeout(() => {
    // 模擬處理結果
    const totalRows = Math.floor(Math.random() * 1000) + 10;
    const successRate = 0.85 + Math.random() * 0.1; // 85-95% 成功率
    const successRows = Math.floor(totalRows * successRate);
    const failedRows = Math.floor((totalRows - successRows) * 0.3);
    const skippedRows = totalRows - successRows - failedRows;

    mockImportRecord.status = failedRows > totalRows * 0.1 ? ImportStatus.FAILED : ImportStatus.COMPLETED;
    mockImportRecord.totalRows = totalRows;
    mockImportRecord.processedRows = totalRows;
    mockImportRecord.successRows = successRows;
    mockImportRecord.failedRows = failedRows;
    mockImportRecord.skippedRows = skippedRows;
    mockImportRecord.completedAt = new Date().toISOString();

    // 產生模擬錯誤
    if (failedRows > 0) {
      mockImportRecord.errors = Array.from({ length: Math.min(failedRows, 5) }, (_, index) => ({
        row: Math.floor(Math.random() * totalRows) + 1,
        column: 'vesselCode',
        field: 'vesselCode',
        value: `INVALID_${index}`,
        errorType: 'validation' as const,
        message: '船舶代碼格式不正確',
        severity: 'error' as const
      }));
    }

    mockImportRecord.summary = {
      dataType,
      newRecords: successRows - Math.floor(successRows * 0.2),
      updatedRecords: Math.floor(successRows * 0.2),
      duplicatesFound: skippedRows,
      invalidRecords: failedRows,
      fieldStats: [
        {
          fieldName: 'vesselCode',
          filledCount: totalRows,
          emptyCount: 0,
          invalidCount: failedRows,
          uniqueValues: successRows
        },
        {
          fieldName: 'vesselName',
          filledCount: totalRows - 2,
          emptyCount: 2,
          invalidCount: 0,
          uniqueValues: totalRows - 2
        }
      ],
      processingTimeMs: Math.random() * 30000 + 5000,
      avgRowProcessingTime: Math.random() * 50 + 10
    };
  }, 2000);

  return mockImportRecord;
};

// 生成模擬匯出請求
export const createExportRequest = (
  dataType: DataType,
  format: FileFormat,
  options: ExportOptions,
  filters: any[] = []
): ExportRequest => {
  const exportId = `export_${Date.now()}_${Math.random().toString(36).substring(2)}`;

  return {
    id: exportId,
    dataType,
    format,
    fileName: `${dataType}_export_${new Date().toISOString().split('T')[0]}.${format}`,
    filters,
    includeFields: [],
    options,
    requestedBy: 'current_user',
    requestedAt: new Date().toISOString(),
    status: ExportStatus.QUEUED
  };
};

// 獲取匯入歷史記錄
export const getImportHistory = (limit: number = 10): ImportRecord[] => {
  return Array.from({ length: Math.min(limit, 20) }, (_, index) => {
    const dataTypes = Object.values(DataType);
    const statuses = Object.values(ImportStatus);
    const randomDataType = dataTypes[Math.floor(Math.random() * dataTypes.length)];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

    const totalRows = Math.floor(Math.random() * 1000) + 10;
    const successRate = randomStatus === ImportStatus.COMPLETED ? 0.9 + Math.random() * 0.1 : Math.random();
    const successRows = Math.floor(totalRows * successRate);

    return {
      id: `import_${index}_${Date.now()}`,
      fileName: `${randomDataType}_data_${index + 1}.csv`,
      fileFormat: FileFormat.CSV,
      dataType: randomDataType,
      fileSize: Math.random() * 5 * 1024 * 1024,
      status: randomStatus,
      totalRows,
      processedRows: randomStatus === ImportStatus.PENDING ? 0 : totalRows,
      successRows: randomStatus === ImportStatus.PENDING ? 0 : successRows,
      failedRows: randomStatus === ImportStatus.PENDING ? 0 : totalRows - successRows,
      skippedRows: 0,
      uploadedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      startedAt: randomStatus !== ImportStatus.PENDING ? new Date(Date.now() - Math.random() * 6 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      completedAt: [ImportStatus.COMPLETED, ImportStatus.FAILED].includes(randomStatus) ?
        new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      errors: [],
      warnings: [],
      summary: {
        dataType: randomDataType,
        newRecords: successRows,
        updatedRecords: 0,
        duplicatesFound: 0,
        invalidRecords: totalRows - successRows,
        fieldStats: [],
        processingTimeMs: Math.random() * 30000,
        avgRowProcessingTime: Math.random() * 50
      },
      uploadedBy: 'user_' + (index + 1),
      options: defaultImportOptions
    };
  });
};

// 獲取匯出歷史記錄
export const getExportHistory = (limit: number = 10): ExportRequest[] => {
  return Array.from({ length: Math.min(limit, 20) }, (_, index) => {
    const dataTypes = Object.values(DataType);
    const formats = Object.values(FileFormat);
    const statuses = Object.values(ExportStatus);

    const randomDataType = dataTypes[Math.floor(Math.random() * dataTypes.length)];
    const randomFormat = formats[Math.floor(Math.random() * formats.length)];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

    const request: ExportRequest = {
      id: `export_${index}_${Date.now()}`,
      dataType: randomDataType,
      format: randomFormat,
      fileName: `${randomDataType}_export_${index + 1}.${randomFormat}`,
      filters: [],
      includeFields: [],
      options: defaultExportOptions,
      requestedBy: 'user_' + (index + 1),
      requestedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: randomStatus
    };

    if ([ExportStatus.COMPLETED, ExportStatus.EXPIRED].includes(randomStatus)) {
      request.completedAt = new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString();
      request.downloadUrl = `/api/downloads/${request.id}`;
      request.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24小時後過期
    }

    return request;
  });
};

// 下載模板檔案
export const downloadTemplate = (dataType: DataType, format: FileFormat): void => {
  const template = dataTemplates[dataType];
  if (!template) {
    throw new Error(`找不到 ${dataType} 的資料模板`);
  }

  let content = '';
  let mimeType = '';
  let fileExtension = '';

  switch (format) {
    case FileFormat.CSV:
      // 生成CSV標題行
      const headers = template.fields.map(field => field.displayName).join(',');
      const sampleRow = template.fields.map(field => field.example || '').join(',');
      content = `${headers}\n${sampleRow}`;
      mimeType = 'text/csv';
      fileExtension = 'csv';
      break;

    case FileFormat.JSON:
      const jsonTemplate = {
        template: {
          name: template.name,
          version: template.version,
          fields: template.fields
        },
        sampleData: template.sampleData
      };
      content = JSON.stringify(jsonTemplate, null, 2);
      mimeType = 'application/json';
      fileExtension = 'json';
      break;

    default:
      throw new Error(`不支援的模板格式: ${format}`);
  }

  // 創建下載連結
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${template.name}_template.${fileExtension}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};