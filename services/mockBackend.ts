import { Report, Job, JobStatus, ReportStats, CsvRow } from '../types';

// Keys for localStorage
const STORAGE_KEY_REPORTS = 'ngo_tracker_reports';
const STORAGE_KEY_JOBS = 'ngo_tracker_jobs';

// Helper to simulate network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Data Access Layer ---

const getReports = (): Report[] => {
  const data = localStorage.getItem(STORAGE_KEY_REPORTS);
  if (data) {
    return JSON.parse(data);
  }

  // Seed data if empty to make the dashboard look good initially
  const currentMonth = new Date().toISOString().slice(0, 7);
  const prevDate = new Date();
  prevDate.setMonth(prevDate.getMonth() - 1);
  const prevMonth = prevDate.toISOString().slice(0, 7);

  const seedData: Report[] = [
    { id: 'seed-1', ngoId: 'Hope Foundation', month: currentMonth, region: 'North', peopleHelped: 450, eventsConducted: 3, fundsUtilized: 12500, createdAt: new Date().toISOString() },
    { id: 'seed-2', ngoId: 'Green Earth Initiative', month: currentMonth, region: 'South', peopleHelped: 1200, eventsConducted: 8, fundsUtilized: 5400, createdAt: new Date().toISOString() },
    { id: 'seed-3', ngoId: 'Tech For All', month: currentMonth, region: 'West', peopleHelped: 85, eventsConducted: 1, fundsUtilized: 2100, createdAt: new Date().toISOString() },
    { id: 'seed-4', ngoId: 'Urban Care', month: currentMonth, region: 'North', peopleHelped: 320, eventsConducted: 5, fundsUtilized: 8900, createdAt: new Date().toISOString() },
    { id: 'seed-5', ngoId: 'Rural Development Co', month: currentMonth, region: 'East', peopleHelped: 2100, eventsConducted: 12, fundsUtilized: 35000, createdAt: new Date().toISOString() },
    { id: 'seed-6', ngoId: 'Animal Welfare Trust', month: currentMonth, region: 'South', peopleHelped: 150, eventsConducted: 2, fundsUtilized: 4000, createdAt: new Date().toISOString() },
    { id: 'seed-7', ngoId: 'Hope Foundation', month: prevMonth, region: 'North', peopleHelped: 410, eventsConducted: 3, fundsUtilized: 11000, createdAt: new Date().toISOString() },
    { id: 'seed-8', ngoId: 'Green Earth Initiative', month: prevMonth, region: 'South', peopleHelped: 1100, eventsConducted: 7, fundsUtilized: 5000, createdAt: new Date().toISOString() },
  ];

  localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(seedData));
  return seedData;
};

const saveReports = (reports: Report[]) => {
  localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(reports));
};

const getJobs = (): Record<string, Job> => {
  const data = localStorage.getItem(STORAGE_KEY_JOBS);
  return data ? JSON.parse(data) : {};
};

const saveJob = (job: Job) => {
  const jobs = getJobs();
  jobs[job.id] = job;
  localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
};

// --- Service Methods ---

export const submitSingleReport = async (report: Omit<Report, 'id' | 'createdAt'>): Promise<Report> => {
  await delay(600); // Simulate network
  const reports = getReports();
  
  // Idempotency check: NGO + Month
  const existingIndex = reports.findIndex(r => r.ngoId === report.ngoId && r.month === report.month);
  
  const newReport: Report = {
    ...report,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    // Update existing
    reports[existingIndex] = { ...reports[existingIndex], ...report }; // Merge updates
  } else {
    reports.push(newReport);
  }

  saveReports(reports);
  return newReport;
};

interface DashboardFilters {
  region?: string;
  ngoId?: string;
}

export const getDashboardStats = async (month?: string, filters?: DashboardFilters): Promise<{ stats: ReportStats, reports: Report[] }> => {
  await delay(400);
  let reports = getReports();

  if (month) {
    reports = reports.filter(r => r.month === month);
  }

  if (filters?.region && filters.region !== 'All') {
    reports = reports.filter(r => r.region === filters.region);
  }

  if (filters?.ngoId && filters.ngoId !== 'All') {
    reports = reports.filter(r => r.ngoId === filters.ngoId);
  }

  const uniqueNGOs = new Set(reports.map(r => r.ngoId));

  const stats: ReportStats = {
    totalNGOs: uniqueNGOs.size,
    totalPeopleHelped: reports.reduce((acc, curr) => acc + curr.peopleHelped, 0),
    totalEventsConducted: reports.reduce((acc, curr) => acc + curr.eventsConducted, 0),
    totalFundsUtilized: reports.reduce((acc, curr) => acc + curr.fundsUtilized, 0),
  };

  return { stats, reports };
};

export const getFilterOptions = async (month?: string) => {
  await delay(200);
  let reports = getReports();
  if (month) {
    reports = reports.filter(r => r.month === month);
  }
  
  const regions = Array.from(new Set(reports.map(r => r.region || 'Unknown'))).sort();
  const ngos = Array.from(new Set(reports.map(r => r.ngoId))).sort();

  return { regions, ngos };
};

// --- Bulk Upload Simulation ---

export const uploadBulkCsv = async (fileName: string, rows: CsvRow[]): Promise<string> => {
  await delay(800);
  const jobId = crypto.randomUUID();
  
  const job: Job = {
    id: jobId,
    fileName,
    status: JobStatus.PENDING,
    totalRows: rows.length,
    processedRows: 0,
    failedRows: 0,
    errors: [],
    createdAt: Date.now(),
  };

  saveJob(job);
  processJobInBackground(jobId, rows);

  return jobId;
};

const processJobInBackground = (jobId: string, rows: CsvRow[]) => {
  const BATCH_SIZE = 5;
  const PROCESS_SPEED_MS = 1000;
  const currentMonth = new Date().toISOString().slice(0, 7);

  let currentIndex = 0;

  const interval = setInterval(() => {
    const jobs = getJobs();
    const currentJob = jobs[jobId];

    if (!currentJob) {
      clearInterval(interval);
      return;
    }

    const batch = rows.slice(currentIndex, currentIndex + BATCH_SIZE);
    
    if (batch.length === 0) {
      currentJob.status = JobStatus.COMPLETED;
      saveJob(currentJob);
      clearInterval(interval);
      return;
    }

    const reports = getReports();
    let newFailures = 0;
    const errors: string[] = [];

    batch.forEach((row, idx) => {
        const people = Number(row.peopleHelped);
        const events = Number(row.eventsConducted);
        const funds = Number(row.fundsUtilized);

        if (!row.ngoId || !row.month || isNaN(people) || isNaN(events) || isNaN(funds)) {
            newFailures++;
            errors.push(`Row ${currentIndex + idx + 1}: Invalid data format.`);
        } else if (!/^\d{4}-\d{2}$/.test(row.month)) {
            newFailures++;
            errors.push(`Row ${currentIndex + idx + 1}: Invalid month format '${row.month}'. Expected YYYY-MM.`);
        } else if (row.month > currentMonth) {
            newFailures++;
            errors.push(`Row ${currentIndex + idx + 1}: Future month '${row.month}' is not allowed.`);
        } else {
            const existingIndex = reports.findIndex(r => r.ngoId === row.ngoId && r.month === row.month);
            const reportData: Report = {
                id: crypto.randomUUID(),
                ngoId: row.ngoId,
                month: row.month,
                region: row.region || 'Unknown',
                peopleHelped: people,
                eventsConducted: events,
                fundsUtilized: funds,
                createdAt: new Date().toISOString()
            };

            if (existingIndex >= 0) {
                reports[existingIndex] = { ...reports[existingIndex], ...reportData };
            } else {
                reports.push(reportData);
            }
        }
    });

    saveReports(reports);

    currentJob.status = JobStatus.PROCESSING;
    currentJob.processedRows += batch.length;
    currentJob.failedRows += newFailures;
    currentJob.errors = [...(currentJob.errors || []), ...errors];
    
    saveJob(currentJob);

    currentIndex += BATCH_SIZE;

  }, PROCESS_SPEED_MS);
};

export const getJobStatus = async (jobId: string): Promise<Job | null> => {
  await delay(200);
  const jobs = getJobs();
  return jobs[jobId] || null;
};