import React, { useState } from 'react';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';
import { submitSingleReport } from '../services/mockBackend';

const SubmitReport: React.FC = () => {
  const [formData, setFormData] = useState({
    ngoId: '',
    month: new Date().toISOString().slice(0, 7),
    region: 'North',
    peopleHelped: '',
    eventsConducted: '',
    fundsUtilized: ''
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      await submitSingleReport({
        ngoId: formData.ngoId,
        month: formData.month,
        region: formData.region,
        peopleHelped: Number(formData.peopleHelped),
        eventsConducted: Number(formData.eventsConducted),
        fundsUtilized: Number(formData.fundsUtilized),
      });
      setStatus('success');
      // Reset numbers but keep NGO ID and region for convenience
      setFormData(prev => ({ ...prev, peopleHelped: '', eventsConducted: '', fundsUtilized: '' }));
      
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-900">Submit Monthly Report</h2>
          <p className="text-slate-500 mt-1">Enter impact metrics for a single NGO and month.</p>
        </div>
        
        <div className="p-8">
          {status === 'success' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 text-green-700">
              <CheckCircle size={20} />
              <p>Report submitted successfully!</p>
            </div>
          )}

          {status === 'error' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
              <AlertCircle size={20} />
              <p>Failed to submit report. Please try again.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">NGO ID</label>
                <input
                  type="text"
                  name="ngoId"
                  required
                  placeholder="e.g. NGO-123"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={formData.ngoId}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Month</label>
                <input
                  type="month"
                  name="month"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={formData.month}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Region</label>
                <select
                  name="region"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={formData.region}
                  onChange={handleChange}
                >
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                  <option value="Central">Central</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">People Helped</label>
              <input
                type="number"
                name="peopleHelped"
                min="0"
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={formData.peopleHelped}
                onChange={handleChange}
              />
              <p className="text-xs text-slate-400">Total number of beneficiaries for the selected month.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Events Conducted</label>
              <input
                type="number"
                name="eventsConducted"
                min="0"
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={formData.eventsConducted}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Funds Utilized (USD)</label>
              <div className="relative">
                <span className="absolute left-4 top-2 text-slate-400">$</span>
                <input
                  type="number"
                  name="fundsUtilized"
                  min="0"
                  required
                  className="w-full pl-8 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={formData.fundsUtilized}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {status === 'submitting' ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Send size={18} />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SubmitReport;