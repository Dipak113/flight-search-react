import React, { useState, useEffect } from 'react';
import {
  Building2,
  Search as SearchIcon,
  Plane,
  TrendingDown,
  ArrowRight,
  Sparkles,
  Calendar,
  DollarSign,
  Clock,
  PlusCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { statsService } from '../services/statsService';
import { airportService } from '../services/airportService';
import { searchService } from '../services/searchService';
import { DashboardStats, Airport, Search, Flight } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { FlightCard } from '../components/FlightCard';
import { useToast } from '../context/ToastContext';

interface DashboardPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { error, success } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Search state
  const [sourceCode, setSourceCode] = useState('MAA');
  const [destCode, setDestCode] = useState('DEL');
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [searchSubmitting, setSearchSubmitting] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, airportsData] = await Promise.all([
        statsService.getDashboardStats(),
        airportService.getAll(),
      ]);
      setStats(statsData);
      setAirports(airportsData);

      if (airportsData.length >= 2) {
        setSourceCode(airportsData[0].iata_code);
        setDestCode(airportsData[1].iata_code);
      }
    } catch (err: any) {
      error('Error Loading Data', err.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceCode || !destCode) {
      setSearchError('Please select both departure and arrival airports');
      return;
    }
    if (sourceCode === destCode) {
      setSearchError('Source and destination must be different airports.');
      return;
    }

    try {
      setSearchSubmitting(true);
      setSearchError(null);
      const newSearch = await searchService.create({
        source_airport_id: sourceCode,
        destination_airport_id: destCode,
        travel_date: travelDate,
        autoGenerateFlights: true,
      });

      success('Search Created', `Found flights for ${sourceCode} → ${destCode}`);
      onNavigate('search-details', { searchId: newSearch._id });
    } catch (err: any) {
      setSearchError(err.message || 'Failed to create flight search');
    } finally {
      setSearchSubmitting(false);
    }
  };

  if (loading || !stats) {
    return <LoadingSpinner message="Connecting to MongoDB & calculating flight metrics..." />;
  }

  const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Flight Operations Hub</h2>
          <p className="text-sm text-slate-500 mt-1">
            Real-time analytics and management for airports, flight searches, and airline inventories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('search-create')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-blue-200 flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Flight Search</span>
          </button>
          <button
            onClick={() => onNavigate('flight-create')}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            <Plane className="w-4 h-4" />
            <span>Add Flight</span>
          </button>
        </div>
      </div>

      {/* Top 5 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Airports */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Airports</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 tracking-tight">{stats.totalAirports}</p>
          <button
            onClick={() => onNavigate('airports')}
            className="text-[11px] text-blue-600 font-semibold mt-2 hover:underline flex items-center gap-1"
          >
            <span>Manage Registry</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Total Searches */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Searches</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <SearchIcon className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 tracking-tight">{stats.totalSearches}</p>
          <button
            onClick={() => onNavigate('searches')}
            className="text-[11px] text-indigo-600 font-semibold mt-2 hover:underline flex items-center gap-1"
          >
            <span>View Search History</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Total Flights */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-sky-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Flights</span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <Plane className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 tracking-tight">{stats.totalFlights}</p>
          <button
            onClick={() => onNavigate('flights')}
            className="text-[11px] text-sky-600 font-semibold mt-2 hover:underline flex items-center gap-1"
          >
            <span>Explore All Flights</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Average Flight Price */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-emerald-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg Price</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 tracking-tight">
            ₹{stats.avgPrice.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-400 mt-2">Across all airline schedules</p>
        </div>

        {/* Cheapest Flight */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-amber-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cheapest Fare</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-600 mt-3 tracking-tight">
            ₹{stats.minPrice ? stats.minPrice.toLocaleString('en-IN') : '0'}
          </p>
          <p className="text-[11px] text-slate-400 mt-2 truncate">
            {stats.cheapestFlight ? `${stats.cheapestFlight.departure_airport} → ${stats.cheapestFlight.arrival_airport}` : 'No records'}
          </p>
        </div>
      </div>

      {/* Quick Flight Search Widget */}
      <div className="bg-linear-to-r from-blue-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-200 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Instant Flight Search
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Search Flights & Compare Fares
          </h3>
          <p className="text-sm text-blue-100 mt-1">
            Pick your origin, destination, and travel date to trigger an automated MongoDB query.
          </p>
        </div>

        <form onSubmit={handleQuickSearch} className="mt-6 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
          {searchError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/90 text-white text-xs font-semibold">
              {searchError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {/* From */}
            <div>
              <label className="block text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                From (Origin)
              </label>
              <select
                value={sourceCode}
                onChange={(e) => setSourceCode(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white text-slate-900 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {airports.map((a) => (
                  <option key={a._id} value={a.iata_code}>
                    {a.iata_code} {a.city ? `- ${a.city}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* To */}
            <div>
              <label className="block text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                To (Destination)
              </label>
              <select
                value={destCode}
                onChange={(e) => setDestCode(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white text-slate-900 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {airports.map((a) => (
                  <option key={a._id} value={a.iata_code}>
                    {a.iata_code} {a.city ? `- ${a.city}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Travel Date */}
            <div>
              <label className="block text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                Travel Date
              </label>
              <input
                type="date"
                required
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white text-slate-900 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>

            {/* Search Submit */}
            <div className="flex items-end">
              <button
                type="submit"
                disabled={searchSubmitting}
                className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 text-sm font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {searchSubmitting ? (
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <SearchIcon className="w-4 h-4" />
                )}
                <span>Search Flights</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Analytics & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flights by Airline Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">Flights by Airline</h4>
              <p className="text-xs text-slate-500">Distribution of available flights across carriers</p>
            </div>
          </div>

          <div className="h-64 w-full">
            {stats.airlineBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.airlineBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="airline" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val: any, name: any) => [val, 'Flight Count']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {stats.airlineBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No flight distribution data
              </div>
            )}
          </div>
        </div>

        {/* Searches by Date Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">Searches by Date</h4>
              <p className="text-xs text-slate-500">Volume of flight queries by travel date</p>
            </div>
          </div>

          <div className="h-64 w-full">
            {stats.searchesByDate && stats.searchesByDate.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.searchesByDate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val: any) => [val, 'Searches']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="searches"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#2563eb' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No search date timeline available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Searches & Featured Deals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Searches (2 Columns) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">Recent Searches</h4>
              <p className="text-xs text-slate-500">Latest user queries stored in MongoDB Search collection</p>
            </div>
            <button
              onClick={() => onNavigate('searches')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentSearches.length > 0 ? (
              stats.recentSearches.map((s) => {
                const src = typeof s.source_airport_id === 'object' ? (s.source_airport_id as any)?.iata_code : s.source_airport_id;
                const dest = typeof s.destination_airport_id === 'object' ? (s.destination_airport_id as any)?.iata_code : s.destination_airport_id;
                const srcCity = typeof s.source_airport_id === 'object' ? (s.source_airport_id as any)?.city : '';
                const destCity = typeof s.destination_airport_id === 'object' ? (s.destination_airport_id as any)?.city : '';

                return (
                  <div key={s._id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                        {src}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {src} → {dest}
                          </span>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            ID: {s._id.slice(-6)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {srcCity && destCity ? `${srcCity} to ${destCity} • ` : ''}
                          Travel: {s.travel_date}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onNavigate('search-details', { searchId: s._id })}
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 active:bg-blue-100 text-slate-700 text-xs font-semibold rounded-xl transition-all"
                    >
                      View Flights
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No searches created yet.</p>
            )}
          </div>
        </div>

        {/* Quick Hub Statistics */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col justify-between shadow-xs">
          <div>
            <span className="text-[11px] font-mono text-blue-400 uppercase tracking-widest">
              MongoDB Schema Architecture
            </span>
            <h4 className="text-lg font-bold mt-1">Direct Mongoose Relations</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              `Airport` documents are referenced by `Search.source_airport_id` and `Search.destination_airport_id`.
              `Flight` documents reference `Search._id` with automatic cascading cleanup.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs">
                <span className="text-slate-300">Cascading Delete Safety:</span>
                <span className="text-emerald-400 font-semibold">Active</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs">
                <span className="text-slate-300">Average Flight Duration:</span>
                <span className="font-semibold">{Math.floor(stats.avgDuration / 60)}h {stats.avgDuration % 60}m</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button
              onClick={() => onNavigate('flight-explorer')}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <span>Explore Live Flights Aggregator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
