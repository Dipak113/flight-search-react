import React, { useState, useEffect } from 'react';
import {
  Plane,
  Calendar,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';
import { searchService } from '../services/searchService';
import { airportService } from '../services/airportService';
import { flightService } from '../services/flightService';
import { Search, Airport } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';

interface CreateFlightPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const CreateFlightPage: React.FC<CreateFlightPageProps> = ({ onNavigate }) => {
  const { success, error: toastError } = useToast();
  const [searches, setSearches] = useState<Search[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [searchId, setSearchId] = useState('');
  const [airline, setAirline] = useState('IndiGo');
  const [flightNumber, setFlightNumber] = useState('');
  const [departureAirport, setDepartureAirport] = useState('');
  const [arrivalAirport, setArrivalAirport] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(150);
  const [price, setPrice] = useState(4800);
  const [stops, setStops] = useState(0);
  const [aircraft, setAircraft] = useState('Airbus A320neo');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdFlight, setCreatedFlight] = useState<any | null>(null);

  const commonAirlines = ['IndiGo', 'Air India', 'Vistara', 'Akasa Air', 'SpiceJet', 'AirAsia'];

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [searchesRes, airportsData] = await Promise.all([
          searchService.getAll(),
          airportService.getAll(),
        ]);
        setSearches(searchesRes.data);
        setAirports(airportsData);

        if (searchesRes.data.length > 0) {
          const firstSearch = searchesRes.data[0];
          setSearchId(firstSearch._id);

          const src = typeof firstSearch.source_airport_id === 'object' ? (firstSearch.source_airport_id as any)?.iata_code : '';
          const dest = typeof firstSearch.destination_airport_id === 'object' ? (firstSearch.destination_airport_id as any)?.iata_code : '';
          if (src) setDepartureAirport(src);
          if (dest) setArrivalAirport(dest);

          const now = new Date(`${firstSearch.travel_date || new Date().toISOString().slice(0, 10)}T07:30:00.000Z`);
          setDepartureTime(now.toISOString().slice(0, 16));
          const arr = new Date(now.getTime() + 150 * 60 * 1000);
          setArrivalTime(arr.toISOString().slice(0, 16));
        }

        setFlightNumber(`6E-${Math.floor(100 + Math.random() * 899)}`);
      } catch (err: any) {
        toastError('Failed to load form dependencies', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearchSelect = (sId: string) => {
    setSearchId(sId);
    const target = searches.find((s) => s._id === sId);
    if (target) {
      const src = typeof target.source_airport_id === 'object' ? (target.source_airport_id as any)?.iata_code : '';
      const dest = typeof target.destination_airport_id === 'object' ? (target.destination_airport_id as any)?.iata_code : '';
      if (src) setDepartureAirport(src);
      if (dest) setArrivalAirport(dest);

      if (target.travel_date) {
        const d = new Date(`${target.travel_date}T08:00:00.000Z`);
        setDepartureTime(d.toISOString().slice(0, 16));
        const arr = new Date(d.getTime() + durationMinutes * 60 * 1000);
        setArrivalTime(arr.toISOString().slice(0, 16));
      }
    }
  };

  const handleDepTimeChange = (val: string) => {
    setDepartureTime(val);
    if (val && arrivalTime) {
      const diff = Math.round((new Date(arrivalTime).getTime() - new Date(val).getTime()) / (60 * 1000));
      if (diff > 0) setDurationMinutes(diff);
    }
  };

  const handleArrTimeChange = (val: string) => {
    setArrivalTime(val);
    if (departureTime && val) {
      const diff = Math.round((new Date(val).getTime() - new Date(departureTime).getTime()) / (60 * 1000));
      if (diff > 0) setDurationMinutes(diff);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchId) {
      setErrorMsg('Please select an associated search record from MongoDB.');
      return;
    }

    if (!departureAirport || !arrivalAirport) {
      setErrorMsg('Departure and arrival airports are required.');
      return;
    }

    if (departureAirport.toUpperCase() === arrivalAirport.toUpperCase()) {
      setErrorMsg('Departure and arrival airports cannot be the same.');
      return;
    }

    if (!departureTime || !arrivalTime) {
      setErrorMsg('Departure and arrival date/times are required.');
      return;
    }

    if (durationMinutes <= 0) {
      setErrorMsg('Duration must be greater than 0 minutes.');
      return;
    }

    if (price < 0) {
      setErrorMsg('Price cannot be negative.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);

      const flightData = {
        search_id: searchId,
        airline: airline.trim(),
        flight_number: flightNumber.trim() || undefined,
        departure_airport: departureAirport.trim().toUpperCase(),
        arrival_airport: arrivalAirport.trim().toUpperCase(),
        departure_time: new Date(departureTime).toISOString(),
        arrival_time: new Date(arrivalTime).toISOString(),
        duration_minutes: Number(durationMinutes),
        price: Number(price),
        stops: Number(stops),
        aircraft: aircraft.trim(),
      };

      const res = await flightService.create(flightData);
      setCreatedFlight(res);
      success('Flight Created', `Added ${res.airline} flight ${res.flight_number || ''}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create flight');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading flight builder dependencies..." />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Add Flight to Schedule</h2>
        <p className="text-sm text-slate-500 mt-1">
          Insert a new flight document linked to a MongoDB Search reference.
        </p>
      </div>

      {createdFlight ? (
        <div className="bg-white rounded-3xl p-8 border border-emerald-200 shadow-md text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Flight Created Successfully!</h3>
          <p className="text-xs text-slate-500 mt-1">
            Flight ID: <span className="font-mono">{createdFlight._id}</span>
          </p>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 my-6 text-left max-w-md mx-auto space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Airline:</span>
              <span className="font-bold text-slate-900">{createdFlight.airline} ({createdFlight.flight_number})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Route:</span>
              <span className="font-bold text-slate-900">{createdFlight.departure_airport} → {createdFlight.arrival_airport}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fare:</span>
              <span className="font-bold text-emerald-600">₹{createdFlight.price.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setCreatedFlight(null);
                setFlightNumber(`6E-${Math.floor(100 + Math.random() * 899)}`);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Add Another Flight
            </button>
            <button
              onClick={() => onNavigate('flights')}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-blue-200 flex items-center gap-2"
            >
              <span>View in All Flights</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-semibold">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Linked Search Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Linked Search Record <span className="text-rose-500">*</span>
              </label>
              {searches.length === 0 ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  No flight searches available. Please create a Search query first.
                  <button
                    type="button"
                    onClick={() => onNavigate('search-create')}
                    className="block mt-2 font-bold text-blue-600 hover:underline"
                  >
                    Create Search First →
                  </button>
                </div>
              ) : (
                <select
                  required
                  value={searchId}
                  onChange={(e) => handleSearchSelect(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {searches.map((s) => {
                    const src = typeof s.source_airport_id === 'object' ? (s.source_airport_id as any)?.iata_code : s.source_airport_id;
                    const dest = typeof s.destination_airport_id === 'object' ? (s.destination_airport_id as any)?.iata_code : s.destination_airport_id;
                    return (
                      <option key={s._id} value={s._id}>
                        {src} → {dest} ({s.travel_date}) — Search ID: {s._id.slice(-8)}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>

            {/* Airline & Flight Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Airline Carrier <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={airline}
                  onChange={(e) => setAirline(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {commonAirlines.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Flight Number
                </label>
                <input
                  type="text"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. 6E-204"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Departure & Arrival Airports */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Departure Airport <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={departureAirport}
                  onChange={(e) => setDepartureAirport(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="">Select Origin</option>
                  {airports.map((a) => (
                    <option key={a._id} value={a.iata_code}>
                      {a.iata_code} {a.city ? `- ${a.city}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Arrival Airport <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={arrivalAirport}
                  onChange={(e) => setArrivalAirport(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="">Select Destination</option>
                  {airports.map((a) => (
                    <option key={a._id} value={a.iata_code}>
                      {a.iata_code} {a.city ? `- ${a.city}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Departure Date & Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={departureTime}
                  onChange={(e) => handleDepTimeChange(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Arrival Date & Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={arrivalTime}
                  onChange={(e) => handleArrTimeChange(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Duration & Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Duration (Minutes) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  ≈ {Math.floor(durationMinutes / 60)} hours {durationMinutes % 60} minutes
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Fare Price (₹ INR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-slate-400 text-base font-bold">₹</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(parseInt(e.target.value, 10) || 0)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onNavigate('flights')}
                className="px-5 py-3 rounded-2xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || searches.length === 0}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-blue-200 flex items-center gap-2"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <PlusCircle className="w-4 h-4" />
                )}
                <span>Save Flight to MongoDB</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
