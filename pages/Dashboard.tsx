import React, { useEffect, useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { Users, Calendar, DollarSign, Building2, Download, Filter, FileDown, AlertCircle, Info } from 'lucide-react';
import { Report, ReportStats } from '../types';
import { getDashboardStats, getFilterOptions } from '../services/mockBackend';
import SearchableSelect from '../components/SearchableSelect';

const Dashboard: React.FC = () => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  
  // Filters
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedNgo, setSelectedNgo] = useState<string>('All');
  const [monthError, setMonthError] = useState<string | null>(null);
  
  // Filter Options
  const [availableRegions, setAvailableRegions] = useState<string[]>([]);
  const [availableNgos, setAvailableNgos] = useState<string[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch stats with filters
      const data = await getDashboardStats(selectedMonth, {
        region: selectedRegion,
        ngoId: selectedNgo
      });
      setStats(data.stats);
      setReports(data.reports);

      // Fetch options (only if we are not deep filtering, or just refresh always to show what's possible in this month)
      // For better UX, we might want options to filter down, so we fetch options based on just the month.
      const options = await getFilterOptions(selectedMonth);
      setAvailableRegions(options.regions);
      setAvailableNgos(options.ngos);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedRegion, selectedNgo]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setMonthError(null);

    // Prevent clearing the month (enforce selection)
    if (!newValue) return;

    // Validate format YYYY-MM
    if (!/^\d{4}-\d{2}$/.test(newValue)) {
        return; 
    }

    // Validate future date
    if (newValue > currentMonth) {
        setMonthError("Future months cannot be selected.");
        // Clear error after 3 seconds since input reverts
        setTimeout(() => setMonthError(null), 3000);
        return; // Don't update state, effectively rejecting the change
    }

    setSelectedMonth(newValue);
  };

  const handleExportCsv = () => {
    if (reports.length === 0) return;

    // Create summary section
    const summaryRows = [
      ['Impact Report Summary'],
      ['Generated At', new Date().toLocaleString()],
      ['Filter: Month', selectedMonth],
      ['Filter: Region', selectedRegion],
      ['Filter: NGO', selectedNgo],
      [''], // Empty row
      ['Total NGOs', stats?.totalNGOs || 0],
      ['Total People Helped', stats?.totalPeopleHelped || 0],
      ['Total Events Conducted', stats?.totalEventsConducted || 0],
      ['Total Funds Utilized', stats?.totalFundsUtilized || 0],
      [''], // Empty row
      ['Detailed Reports']
    ];

    const headers = ['NGO ID', 'Month', 'Region', 'People Helped', 'Events Conducted', 'Funds Utilized', 'Submitted At'];
    
    const csvContent = [
      ...summaryRows.map(row => row.join(',')),
      headers.join(','),
      ...reports.map(r => [
        `"${r.ngoId}"`,
        `"${r.month}"`,
        `"${r.region || 'Unknown'}"`,
        r.peopleHelped,
        r.eventsConducted,
        r.fundsUtilized,
        `"${r.createdAt}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Construct filename
    let filename = `impact_report_${selectedMonth}`;
    if (selectedRegion !== 'All') filename += `_${selectedRegion}`;
    if (selectedNgo !== 'All') filename += `_${selectedNgo.replace(/[^a-z0-9]/gi, '_')}`;
    filename += '.csv';

    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format data for charts
  const chartData = reports.map(r => ({
    name: r.ngoId,
    impact: r.peopleHelped,
    funds: r.fundsUtilized,
    region: r.region
  })).slice(0, 10); // Show top 10

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Impact Dashboard</h2>
            <p className="text-slate-500">Overview of NGO performance and resource utilization.</p>
          </div>
          
          <div className="flex gap-3 self-start sm:self-auto">
            <button 
                onClick={handleExportCsv}
                disabled={loading || reports.length === 0}
                className="px-4 py-2 text-sm bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 font-medium flex items-center gap-2 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileDown size={16} /> Export CSV
            </button>
            <button 
                onClick={loadData}
                className="px-4 py-2 text-sm bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 font-medium flex items-center gap-2 transition-colors shadow-sm"
              >
                <Download size={16} /> Refresh
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium mr-2">
            <Filter size={16} />
            Filters:
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full md:w-auto flex-1">
            <div className="relative w-full">
                <input 
                  type="month"
                  max={currentMonth}
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  className={`px-3 py-2 bg-slate-50 border rounded-lg text-sm focus:ring-2 focus:outline-none w-full ${monthError ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:ring-blue-500'}`}
                />
                {monthError && (
                  <div className="absolute top-full left-0 mt-1 z-10 w-full px-2 py-1.5 bg-red-50 border border-red-200 rounded text-xs text-red-600 font-medium shadow-lg flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle size={12} />
                    {monthError}
                  </div>
                )}
            </div>

            <select 
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="All">All Regions</option>
              {availableRegions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <SearchableSelect 
              options={availableNgos}
              value={selectedNgo}
              onChange={setSelectedNgo}
              label="All NGOs"
              placeholder="Search NGOs..."
            />
          </div>

          {(selectedRegion !== 'All' || selectedNgo !== 'All') && (
            <button 
              onClick={() => { setSelectedRegion('All'); setSelectedNgo('All'); }}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
           {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>)}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total NGOs" 
              description="Number of unique organizations that submitted data."
              value={stats?.totalNGOs || 0} 
              icon={<Building2 className="text-blue-600" size={24} />}
              color="bg-blue-50"
            />
            <StatCard 
              title="People Helped" 
              description="Total beneficiaries reached across all selected regions."
              value={stats?.totalPeopleHelped || 0} 
              icon={<Users className="text-green-600" size={24} />}
              color="bg-green-50"
            />
            <StatCard 
              title="Events Conducted" 
              description="Count of workshops, camps, and community drives held."
              value={stats?.totalEventsConducted || 0} 
              icon={<Calendar className="text-purple-600" size={24} />}
              color="bg-purple-50"
            />
            <StatCard 
              title="Funds Utilized" 
              description="Total financial resources deployed in USD."
              value={`$${(stats?.totalFundsUtilized || 0).toLocaleString()}`} 
              icon={<DollarSign className="text-amber-600" size={24} />}
              color="bg-amber-50"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold mb-6">Impact by NGO {selectedRegion !== 'All' ? `(${selectedRegion})` : ''}</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{fontSize: 12}} />
                      <YAxis tick={{fontSize: 12}} />
                      <Tooltip />
                      <Bar dataKey="impact" fill="#3b82f6" radius={[4, 4, 0, 0]} name="People Helped" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
             </div>

             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold mb-6">Funds Utilization</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{fontSize: 12}} />
                      <YAxis tick={{fontSize: 12}} />
                      <Tooltip />
                      <Line type="monotone" dataKey="funds" stroke="#f59e0b" strokeWidth={2} name="Funds ($)" dot={{r: 4}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
             </div>
          </div>

          {/* Recent Reports Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
               <h3 className="text-lg font-semibold">Detailed Reports</h3>
               <span className="text-xs text-slate-500 font-normal">
                 Showing {reports.length} report(s)
               </span>
             </div>
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-slate-50 text-slate-500 font-medium">
                   <tr>
                     <th className="px-6 py-3">NGO ID</th>
                     <th className="px-6 py-3">Region</th>
                     <th className="px-6 py-3">People Helped</th>
                     <th className="px-6 py-3">Events</th>
                     <th className="px-6 py-3">Funds</th>
                     <th className="px-6 py-3">Submitted At</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {reports.length === 0 ? (
                     <tr>
                       <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                         No reports found matching your criteria.
                       </td>
                     </tr>
                   ) : (
                     reports.map(report => (
                       <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                         <td className="px-6 py-3 font-medium text-slate-900">{report.ngoId}</td>
                         <td className="px-6 py-3">
                           <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-100 text-xs font-medium text-slate-600">
                             {report.region || 'Unknown'}
                           </span>
                         </td>
                         <td className="px-6 py-3">{report.peopleHelped.toLocaleString()}</td>
                         <td className="px-6 py-3">{report.eventsConducted}</td>
                         <td className="px-6 py-3">${report.fundsUtilized.toLocaleString()}</td>
                         <td className="px-6 py-3 text-slate-500">
                           {new Date(report.createdAt).toLocaleDateString()}
                         </td>
                       </tr>
                     ))
                   )}
                 </tbody>
               </table>
             </div>
          </div>
        </>
      )}
    </div>
  );
};

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    description: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, description }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
    <div>
      <div className="flex items-center gap-1.5 mb-1 group relative w-fit">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <Info size={14} className="text-slate-400 cursor-help" />
        
        {/* Tooltip */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center">
          {description}
          {/* Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
        </div>
      </div>
      <h3 className="text-2xl font-bold text-slate-900">{typeof value === 'number' ? value.toLocaleString() : value}</h3>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      {icon}
    </div>
  </div>
);

export default Dashboard;