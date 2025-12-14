import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileText, Check, AlertTriangle, RefreshCw, X, AlertCircle } from 'lucide-react';
import { uploadBulkCsv, getJobStatus } from '../services/mockBackend';
import { parseCsv } from '../utils/csvParser';
import { Job, JobStatus } from '../types';

const BulkUpload: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Polling Effect
  useEffect(() => {
    let interval: any;

    if (activeJobId && jobStatus?.status !== JobStatus.COMPLETED && jobStatus?.status !== JobStatus.FAILED) {
      interval = setInterval(async () => {
        const status = await getJobStatus(activeJobId);
        setJobStatus(status);
        if (status?.status === JobStatus.COMPLETED || status?.status === JobStatus.FAILED) {
          clearInterval(interval);
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [activeJobId, jobStatus?.status]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (file.type !== "text/csv" && !file.name.endsWith('.csv')) {
      setError("Please upload a valid CSV file.");
      return;
    }
    setError(null);
    setValidationErrors([]);
    setFile(file);
    // Reset job state when new file is chosen
    setActiveJobId(null);
    setJobStatus(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    setValidationErrors([]);
    setError(null);

    try {
      const text = await file.text();
      const rows = parseCsv(text);
      
      if (rows.length === 0) {
        setError("CSV file appears to be empty or invalid format.");
        return;
      }

      // Client-side Validation
      const currentMonth = new Date().toISOString().slice(0, 7);
      const errors: string[] = [];

      rows.forEach((row, index) => {
        // CSV parser treats row 0 as data (headers processed separately)
        // Let's denote row number relative to file content (Header is 1, so first data row is 2)
        const rowNum = index + 2; 

        if (!row.month) {
            errors.push(`Row ${rowNum}: Month field is missing.`);
        } else if (!/^\d{4}-\d{2}$/.test(row.month)) {
            errors.push(`Row ${rowNum}: Invalid month format '${row.month}'. Expected YYYY-MM.`);
        } else if (row.month > currentMonth) {
            errors.push(`Row ${rowNum}: Future month '${row.month}' is not allowed (Current: ${currentMonth}).`);
        }
      });

      if (errors.length > 0) {
        setValidationErrors(errors);
        return;
      }

      const jobId = await uploadBulkCsv(file.name, rows);
      setActiveJobId(jobId);
    } catch (e) {
      console.error(e);
      setError("Failed to process file.");
    }
  };

  const reset = () => {
    setFile(null);
    setActiveJobId(null);
    setJobStatus(null);
    setError(null);
    setValidationErrors([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Helper for progress bar color
  const getProgressColor = () => {
    if (!jobStatus) return 'bg-blue-600';
    if (jobStatus.status === JobStatus.FAILED) return 'bg-red-600';
    if (jobStatus.status === JobStatus.COMPLETED) return 'bg-green-600';
    return 'bg-blue-600';
  };

  const progressPercentage = jobStatus 
    ? Math.round((jobStatus.processedRows / jobStatus.totalRows) * 100) 
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Bulk Report Upload</h2>
        <p className="text-slate-500">Upload CSV files to submit multiple NGO reports at once.</p>
      </div>

      {/* CSV Template Info */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-800">
         <strong>Format Required:</strong> The CSV should contain headers: <code>ngoId, month, region, peopleHelped, eventsConducted, fundsUtilized</code>
         <br/>
         <span className="text-xs text-blue-600 mt-1 block">Legacy format without 'region' is also supported (defaults to 'Unknown').</span>
      </div>

      {/* Main Upload Area */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden p-8">
        {!activeJobId ? (
          /* Upload State */
          <div className="space-y-6">
            <div 
              className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-colors ${
                dragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                onChange={handleChange} 
                accept=".csv"
              />
              
              {file ? (
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText size={32} />
                  </div>
                  <p className="font-medium text-slate-900">{file.name}</p>
                  <p className="text-sm text-slate-500 mb-4">{(file.size / 1024).toFixed(2)} KB</p>
                  <button 
                    onClick={reset}
                    className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1 mx-auto"
                  >
                    <X size={16} /> Remove File
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UploadCloud size={32} />
                  </div>
                  <p className="font-medium text-slate-900">Click to upload or drag and drop</p>
                  <p className="text-sm text-slate-500">CSV files only (max 10MB)</p>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                  >
                    Select File
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {validationErrors.length > 0 && (
               <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-center gap-2 text-orange-800 font-semibold mb-2">
                    <AlertCircle size={18} />
                    <span>Validation Errors Found ({validationErrors.length})</span>
                  </div>
                  <div className="max-h-40 overflow-y-auto text-sm text-orange-700 space-y-1 pl-6">
                    {validationErrors.map((err, i) => (
                      <div key={i} className="list-item list-disc">{err}</div>
                    ))}
                  </div>
                  <div className="mt-3 text-xs text-orange-600">
                    Please correct these rows in your CSV file and try again.
                  </div>
               </div>
            )}

            <div className="flex justify-end">
              <button 
                onClick={handleUpload}
                disabled={!file}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Start Upload
              </button>
            </div>
          </div>
        ) : (
          /* Processing State */
          <div className="space-y-6">
             <div className="flex items-center justify-between border-b border-slate-100 pb-4">
               <div>
                  <h3 className="font-semibold text-lg text-slate-900">Processing Upload</h3>
                  <p className="text-sm text-slate-500">Job ID: {activeJobId}</p>
               </div>
               <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                 ${jobStatus?.status === JobStatus.COMPLETED ? 'bg-green-100 text-green-700' : 
                   jobStatus?.status === JobStatus.FAILED ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                 {jobStatus?.status || 'INITIALIZING'}
               </div>
             </div>

             {/* Progress Bar */}
             <div className="space-y-2">
               <div className="flex justify-between text-sm font-medium">
                 <span>Progress</span>
                 <span>{progressPercentage}%</span>
               </div>
               <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                 <div 
                   className={`h-full transition-all duration-500 ${getProgressColor()}`}
                   style={{ width: `${progressPercentage}%` }}
                 ></div>
               </div>
               <p className="text-xs text-slate-500 text-right">
                 {jobStatus ? `${jobStatus.processedRows} of ${jobStatus.totalRows} rows processed` : 'Starting...'}
               </p>
             </div>

             {/* Stats / Errors */}
             {jobStatus && (
               <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                    <div className="text-2xl font-bold text-green-700">{jobStatus.processedRows - jobStatus.failedRows}</div>
                    <div className="text-xs text-green-600 font-medium uppercase">Successful Rows</div>
                 </div>
                 <div className="p-4 bg-red-50 rounded-lg border border-red-100">
                    <div className="text-2xl font-bold text-red-700">{jobStatus.failedRows}</div>
                    <div className="text-xs text-red-600 font-medium uppercase">Failed Rows</div>
                 </div>
               </div>
             )}
             
             {/* Error Log */}
             {jobStatus?.errors && jobStatus.errors.length > 0 && (
               <div className="mt-4">
                 <h4 className="text-sm font-semibold text-slate-700 mb-2">Error Log</h4>
                 <div className="bg-slate-50 rounded-lg border border-slate-200 p-4 max-h-40 overflow-y-auto text-xs font-mono text-red-600 space-y-1">
                   {jobStatus.errors.map((err, idx) => (
                     <div key={idx} className="flex gap-2">
                       <span>•</span>
                       <span>{err}</span>
                     </div>
                   ))}
                 </div>
               </div>
             )}

             {/* Actions */}
             {(jobStatus?.status === JobStatus.COMPLETED || jobStatus?.status === JobStatus.FAILED) && (
               <div className="pt-4 flex justify-end">
                 <button 
                   onClick={reset}
                   className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg flex items-center gap-2 transition-colors"
                 >
                   <RefreshCw size={18} /> Upload Another
                 </button>
               </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkUpload;