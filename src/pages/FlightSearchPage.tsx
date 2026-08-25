import React, { useState, useEffect } from 'react';
import {
  Compass,
  Plane,
  Calendar,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowLeftRight,
} from 'lucide-react';
import { flightService } from '../services/flightService';
import { airportService } from '../services/airportService';
import { searchService } from '../services/searchService';
import { Flight, Airport } from '../types';
import { FlightCard } from '../components/FlightCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

interface FlightSearchPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const FlightSearchPage: React.FC<FlightSearchPageProps> = ({ onNavigate }) => {
  const { success, error } = useToast();
  const [airports, setAirports] = useState<Airport[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Search Query Params
  const [source, setSource] = useState('MAA');
  const [destination, setDestination] = useState('DEL');
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [maxDuration, setMaxDuration] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState('price');
  const [sortOrder, setSortOrder] = useState('asc');

  // Booking details state
  const [selectedFlightForBooking, setSelectedFlightForBooking] = useState<Flight | null>(null);

  const commonAirlines = ['IndiGo', 'Air India', 'Vistara', 'Akasa Air', 'SpiceJet'];

  useEffect(() => {
    async function init() {
      try {
        setInitialLoading(true);
        const airportsList = await airportService.getAll();
        setAirports(airportsList);

        if (airportsList.length >= 2) {
          setSource(airportsList[0].iata_code);
          setDestination(airportsList[1].iata_code);
        }

        // Perform initial search
        await executeSearch(
          airportsList[0]?.iata_code || 'MAA',
          airportsList[1]?.iata_code || 'DEL'
        );
      } catch (err: any) {
        error('Initialization Error', err.message);
      } finally {
        setInitialLoading(false);
      }
    }
    init();
  }, []);

  const executeSearch = async (src = source, dest = destination) => {
    if (!src || !dest) return;
    if (src === dest) {
      error('Invalid Route', 'Source and destination must be different airports.');
      return;
    }

    try {
      setLoading(true);
      const results = await flightService.search({
        source: src,
        destination: dest,
        airline: selectedAirlines.length > 0 ? selectedAirlines.join(',') : undefined,
        maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
        maxDuration: maxDuration !== '' ? Number(maxDuration) : undefined,
        sortBy,
        sortOrder,
      });

      // If no flights found for route, offer to auto-create search record
      if (results.length === 0) {
        const srcObj = airports.find((a) => a.iata_code === src);
        const destObj = airports.find((a) => a.iata_code === dest);
        if (srcObj && destObj) {
          // Auto generate flights for this route via Search service
          const newSearch = await searchService.create({
            source_airport_id: srcObj._id,
            destination_airport_id: destObj._id,
            travel_date: travelDate,
            autoGenerateFlights: true,
          });
          const freshFlights = await searchService.getFlights(newSearch._id);
          setFlights(freshFlights);
          return;
        }
      }

      setFlights(results);
    } catch (err: any) {
      error('Search Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch();
  };

  const handleSwap = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
    executeSearch(destination, source);
  };

  const toggleAirline = (a: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a]
    );
  };

  useEffect(() => {
    if (!initialLoading) {
      executeSearch();
    }
  }, [selectedAirlines, maxPrice, maxDuration, sortBy, sortOrder]);

  if (initialLoading) {
    return <LoadingSpinner message="Initializing Flight Explorer & querying MongoDB..." />;
  }

  const srcAirport = airports.find((a) => a.iata_code === source);
  const destAirport = airports.find((a) => a.iata_code === destination);

  return (
    <div className="space-y-6 pb-16">
      {/* Search Header Banner */}
      <div className="bg-linear-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-xl mb-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/10 px-3 py-1 rounded-full backdrop-blur-md mb-2">
            <Compass className="w-3.5 h-3.5" /> Real-time Flight Engine
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Explore & Compare Flights</h2>
          <p className="text-sm text-blue-100 mt-1">
            Search scheduled routes, filter by budget and carrier, and simulate live passenger bookings.
          </p>
        </div>

        {/* Route Selector Bar */}
        <form onSubmit={handleSearchSubmit} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-3 items-center">
            {/* Origin (2 cols) */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                From (Origin)
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white text-slate-900 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {airports.map((a) => (
                  <option key={a._id} value={a.iata_code}>
                    {a.iata_code} {a.city ? `- ${a.city}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap (1 col) */}
            <div className="flex justify-center pt-2 md:pt-4">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap Route"
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* Destination (2 cols) */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                To (Destination)
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white text-slate-900 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {airports.map((a) => (
                  <option key={a._id} value={a.iata_code}>
                    {a.iata_code} {a.city ? `- ${a.city}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Travel Date & Submit (2 cols) */}
            <div className="md:col-span-2 flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                  Travel Date
                </label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white text-slate-900 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 text-xs font-extrabold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Main Search Results & Filters Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Sidebar (1 Col) */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <Filter className="w-4 h-4 text-blue-600" />
                <span>Refine Results</span>
              </div>
              {(selectedAirlines.length > 0 || maxPrice !== '' || maxDuration !== '') && (
                <button
                  onClick={() => {
                    setSelectedAirlines([]);
                    setMaxPrice('');
                    setMaxDuration('');
                  }}
                  className="text-xs text-rose-600 hover:underline font-semibold"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Airlines checkboxes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Airlines
              </label>
              <div className="space-y-2">
                {commonAirlines.map((a) => (
                  <label key={a} className="flex items-center gap-2.5 text-xs text-slate-700 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAirlines.includes(a)}
                      onChange={() => toggleAirline(a)}
                      className="w-4 h-4 rounded-md text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <span>{a}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Max Price Slider/Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Max Budget
                </label>
                <span className="text-xs font-bold text-blue-600">
                  {maxPrice ? `₹${Number(maxPrice).toLocaleString('en-IN')}` : 'Any'}
                </span>
              </div>
              <input
                type="range"
                min={2000}
                max={15000}
                step={500}
                value={maxPrice || 15000}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>₹2,000</span>
                <span>₹15,000</span>
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Sort Results By
              </label>
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [sb, so] = e.target.value.split('-');
                  setSortBy(sb);
                  setSortOrder(so);
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="price-asc">Cheapest First</option>
                <option value="price-desc">Highest Price First</option>
                <option value="duration-asc">Fastest Duration</option>
                <option value="departure-asc">Earliest Departure</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results List (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-slate-200/90 shadow-xs">
            <span className="text-xs font-bold text-slate-700">
              {source} → {destination}: <span className="text-blue-600">{flights.length} flights found</span>
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Travel Date: {travelDate}
            </span>
          </div>

          {loading ? (
            <LoadingSpinner message="Searching flight catalog..." />
          ) : flights.length === 0 ? (
            <EmptyState
              title="No Matching Flights"
              description={`No flights found for route ${source} → ${destination} with current filters.`}
              actionText="Search All Flights"
              onAction={() => onNavigate('flights')}
              icon="search"
            />
          ) : (
            <div className="space-y-3.5">
              {flights.map((flight) => (
                <FlightCard
                  key={flight._id}
                  flight={flight}
                  onBook={(f) => setSelectedFlightForBooking(f)}
                  showActions={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Simulation Dialog */}
      {selectedFlightForBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Plane className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Flight Reservation</h3>
                  <p className="text-xs text-slate-500 font-mono">Flight {selectedFlightForBooking.flight_number || selectedFlightForBooking.airline}</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold">
                Seat Confirmed
              </span>
            </div>

            <div className="my-5 p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase">Origin</p>
                  <p className="text-xl font-black text-slate-900">{selectedFlightForBooking.departure_airport}</p>
                  <p className="text-[11px] text-slate-500">{new Date(selectedFlightForBooking.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div className="text-center px-4">
                  <span className="text-[11px] font-semibold text-slate-500">{Math.floor(selectedFlightForBooking.duration_minutes / 60)}h {selectedFlightForBooking.duration_minutes % 60}m</span>
                  <div className="w-20 border-t-2 border-dashed border-blue-400 my-1" />
                  <span className="text-[10px] text-slate-400 font-medium">Non-stop</span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-semibold uppercase">Destination</p>
                  <p className="text-xl font-black text-slate-900">{selectedFlightForBooking.arrival_airport}</p>
                  <p className="text-[11px] text-slate-500">{new Date(selectedFlightForBooking.arrival_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Total Fare (incl. GST & Surcharges):</span>
                <span className="text-lg font-black text-emerald-600">₹{selectedFlightForBooking.price.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedFlightForBooking(null)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
