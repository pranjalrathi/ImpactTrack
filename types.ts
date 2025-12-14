export interface Report {
  id: string;
  ngoId: string;
  month: string; // YYYY-MM
  region: string;
  peopleHelped: number;
  eventsConducted: number;
  fundsUtilized: number;
  createdAt: string;
}

export interface ReportStats {
  totalNGOs: number;
  totalPeopleHelped: number;
  totalEventsConducted: number;
  totalFundsUtilized: number;
}

export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface Job {
  id: string;
  fileName: string;
  status: JobStatus;
  totalRows: number;
  processedRows: number;
  failedRows: number;
  errors: string[];
  createdAt: number;
}

export interface CsvRow {
  ngoId: string;
  month: string;
  region: string;
  peopleHelped: string | number;
  eventsConducted: string | number;
  fundsUtilized: string | number;
}