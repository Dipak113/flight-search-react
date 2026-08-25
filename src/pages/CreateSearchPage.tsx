import React, { useState, useEffect } from 'react';
import {
  Search,
  Plane,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeftRight,
  Sparkles,
} from 'lucide-react';
import { airportService } from '../services/airportService';
import { searchService } from '../services/searchService';
import { Airport } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';

interface CreateSearchPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const CreateSearchPage: React.FC<CreateSearchPageProps> = ({ onNavigate }) => {
  const { success, error: toastError } = useToast();
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);

  const [sourceId, setSourceId] = useState('');
  const [destId, setDestId] = useState('');
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [autoGenerateFlights, setAutoGenerateFlights] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdSearchData, setCreatedSearchData] = useState<any | null>(null);

  useEffect(() => {
    async function loadAirports() {
      try {
        setLoading(true);
        const data = await airportService.getAll();
        setAirports(data);

        if (data.length >= 2) {
          setSourceId(data[0]._id);
          setDestId(data[1]._id);
        } else if (data.length === 1) {
          setSourceId(data[0]._id);
        }
      } catch (err: any) {
        toastError('Failed to load airports', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadAirports();
  }, []);

  const handleSwapAirports = () => {
    const temp = sourceId;
    setSourceId(destId);
    setDestId(temp);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sourceId || !destId) {
      setErrorMsg('Please select both source and destination airports.');
      return;
    }

    if (sourceId === destId) {
      setErrorMsg('Source and destination must be different airports.');
      return;
    }

    if (!travelDate) {
      setErrorMsg('Travel date is required.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);

      const created = await searchService.create({
        source_airport_id: sourceId,
        destination_airport_id: destId,
        travel_date: travelDate,
        autoGenerateFlights,
      });

      setCreatedSearchData(created);
      success('Search Created Successfully', `Saved search ${created._id} to MongoDB`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create search');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading airports for search builder..." />;
  }

  const selectedSource = airports.find((a) => a._id === sourceId);
  const selectedDest = airports.find((a) => a._id === destId);

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create Flight Search</h2>
        <p className="text-sm text-slate-500 mt-1">
          Define origin, destination, and departure date to store a relational Search query in MongoDB.
        </p>
      </div>

      {createdSearchData ? (
        /* Success Card with redirect action */
        <div className="bg-white rounded-3xl p-8 border border-emerald-200 shadow-md">
          <div className="flex items-center gap-3 text-emerald-600 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Search Record Created!</h3>
              <p className="text-xs text-slate-500 font-mono">Search ID: {createdSearchData._id}</p>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Route</span>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {selectedSource?.iata_code} → {selectedDest?.iata_code}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedSource?.city} to {selectedDest?.city}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 font-semibold uppercase">Travel Date</span>
                <p className="text-base font-bold text-slate-900 mt-0.5">{travelDate}</p>
                <p className="text-xs text-emerald-600 font-semibold">
                  {createdSearchData.flights?.length || 0} Flights generated
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => {
                setCreatedSearchData(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Create Another Search
            </button>
            <button
              onClick={() => onNavigate('search-details', { searchId: createdSearchData._id })}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-blue-200 flex items-center gap-2"
            >
              <span>View Search Flights</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Form Card */
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-semibold">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Airport Dropdowns with Swap Button */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
              {/* From Airport */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  From (Source Airport) <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={sourceId}
                  onChange={(e) => {
                    setSourceId(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="" disabled>
                    Select Origin Airport
                  </option>
                  {airports.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.iata_code} {a.city ? `- ${a.city}` : ''} ({a.name || 'Airport'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center pt-2 md:pt-6">
                <button
                  type="button"
                  onClick={handleSwapAirports}
                  title="Swap Origin & Destination"
                  className="w-10 h-10 rounded-full border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-all shadow-xs"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              {/* To Airport */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  To (Destination Airport) <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={destId}
                  onChange={(e) => {
                    setDestId(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="" disabled>
                    Select Destination Airport
                  </option>
                  {airports.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.iata_code} {a.city ? `- ${a.city}` : ''} ({a.name || 'Airport'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Travel Date */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Travel Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Auto Generate Sample Flights Checkbox */}
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
              <input
                type="checkbox"
                id="autoGen"
                checked={autoGenerateFlights}
                onChange={(e) => setAutoGenerateFlights(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-blue-600 rounded-md border-slate-300 focus:ring-blue-500"
              />
              <label htmlFor="autoGen" className="text-xs text-slate-700 leading-relaxed cursor-pointer">
                <span className="font-bold text-slate-900 block">
                  Automatically generate scheduled flights for this route
                </span>
                Populates realistic airlines (IndiGo, Air India, Vistara, Akasa Air), flight numbers, durations, and fares linked to this new Search ID.
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onNavigate('searches')}
                className="px-5 py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-blue-200 flex items-center gap-2"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>Search & Save to MongoDB</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
