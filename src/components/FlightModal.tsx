import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, X, AlertCircle, Calendar, Clock, DollarSign } from 'lucide-react';
import { Flight, Search, Airport } from '../types';

interface FlightModalProps {
  isOpen: boolean;
  flight?: Flight | null; // If editing
  searches?: Search[];
  airports?: Airport[];
  defaultSearchId?: string;
  defaultDepartureAirport?: string;
  defaultArrivalAirport?: string;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

export const FlightModal: React.FC<FlightModalProps> = ({
  isOpen,
  flight,
  searches = [],
  airports = [],
  defaultSearchId,
  defaultDepartureAirport,
  defaultArrivalAirport,
  onClose,
  onSubmit,
}) => {
  const [searchId, setSearchId] = useState('');
  const [airline, setAirline] = useState('IndiGo');
  const [flightNumber, setFlightNumber] = useState('');
  const [departureAirport, setDepartureAirport] = useState('');
  const [arrivalAirport, setArrivalAirport] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [price, setPrice] = useState(4500);
  const [stops, setStops] = useState(0);
  const [aircraft, setAircraft] = useState('Airbus A320neo');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const commonAirlines = ['IndiGo', 'Air India', 'Vistara', 'Akasa Air', 'SpiceJet', 'AirAsia'];

  useEffect(() => {
    if (flight) {
      const sId = typeof flight.search_id === 'object' ? (flight.search_id as any)?._id : flight.search_id;
      setSearchId(sId || '');
      setAirline(flight.airline || 'IndiGo');
      setFlightNumber(flight.flight_number || '');
      setDepartureAirport(flight.departure_airport || '');
      setArrivalAirport(flight.arrival_airport || '');
      setDepartureTime(flight.departure_time ? new Date(flight.departure_time).toISOString().slice(0, 16) : '');
      setArrivalTime(flight.arrival_time ? new Date(flight.arrival_time).toISOString().slice(0, 16) : '');
      setDurationMinutes(flight.duration_minutes || 120);
      setPrice(flight.price || 4500);
      setStops(flight.stops || 0);
      setAircraft(flight.aircraft || 'Airbus A320neo');
    } else {
      const initSearchId = defaultSearchId || (searches.length > 0 ? searches[0]._id : '');
      setSearchId(initSearchId);
      setAirline('IndiGo');
      setFlightNumber(`6E-${Math.floor(100 + Math.random() * 899)}`);

      // Set defaults based on selected search
      if (defaultDepartureAirport) setDepartureAirport(defaultDepartureAirport);
      else if (searches.length > 0) {
        const s = searches.find((x) => x._id === initSearchId) || searches[0];
        const srcCode = typeof s.source_airport_id === 'object' ? (s.source_airport_id as any)?.iata_code : '';
        const destCode = typeof s.destination_airport_id === 'object' ? (s.destination_airport_id as any)?.iata_code : '';
        if (srcCode) setDepartureAirport(srcCode);
        if (destCode) setArrivalAirport(destCode);
      }

      if (defaultArrivalAirport) setArrivalAirport(defaultArrivalAirport);

      const now = new Date();
      now.setDate(now.getDate() + 5);
      now.setHours(9, 30, 0, 0);
      const depIso = now.toISOString().slice(0, 16);
      setDepartureTime(depIso);

      const arr = new Date(now.getTime() + 150 * 60 * 1000);
      setArrivalTime(arr.toISOString().slice(0, 16));
      setDurationMinutes(150);
      setPrice(4900);
      setStops(0);
      setAircraft('Airbus A320neo');
    }
    setError(null);
  }, [flight, isOpen, defaultSearchId, defaultDepartureAirport, defaultArrivalAirport, searches]);

  // Update departure/arrival airport when search selection changes in modal
  const handleSearchChange = (sId: string) => {
    setSearchId(sId);
    const targetSearch = searches.find((s) => s._id === sId);
    if (targetSearch) {
      const srcCode = typeof targetSearch.source_airport_id === 'object' ? (targetSearch.source_airport_id as any)?.iata_code : '';
      const destCode = typeof targetSearch.destination_airport_id === 'object' ? (targetSearch.destination_airport_id as any)?.iata_code : '';
      if (srcCode) setDepartureAirport(srcCode);
      if (destCode) setArrivalAirport(destCode);

      if (targetSearch.travel_date) {
        const travelDate = new Date(`${targetSearch.travel_date}T08:00:00.000Z`);
        setDepartureTime(travelDate.toISOString().slice(0, 16));
        const arrDate = new Date(travelDate.getTime() + durationMinutes * 60 * 1000);
        setArrivalTime(arrDate.toISOString().slice(0, 16));
      }
    }
  };

  // Recalculate duration automatically when dep or arr time changes
  const handleDepartureTimeChange = (val: string) => {
    setDepartureTime(val);
    if (val && arrivalTime) {
      const diff = Math.round((new Date(arrivalTime).getTime() - new Date(val).getTime()) / (60 * 1000));
      if (diff > 0) setDurationMinutes(diff);
    }
  };

  const handleArrivalTimeChange = (val: string) => {
    setArrivalTime(val);
    if (departureTime && val) {
      const diff = Math.round((new Date(val).getTime() - new Date(departureTime).getTime()) / (60 * 1000));
      if (diff > 0) setDurationMinutes(diff);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId && !flight) {
      setError('Please select an associated flight search');
      return;
    }

    if (!departureAirport || !arrivalAirport) {
      setError('Departure and arrival airports are required');
      return;
    }

    if (departureAirport.toUpperCase() === arrivalAirport.toUpperCase()) {
      setError('Departure and arrival airports cannot be the same');
      return;
    }

    if (!departureTime || !arrivalTime) {
      setError('Please provide valid departure and arrival date/times');
      return;
    }

    if (durationMinutes <= 0) {
      setError('Duration must be greater than 0 minutes');
      return;
    }

    if (price < 0) {
      setError('Price cannot be negative');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSubmit({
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
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save flight');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={loading ? undefined : onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 z-10 my-8 max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 sticky top-0 bg-white z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Plane className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {flight ? `Edit Flight (${flight.flight_number || flight.airline})` : 'Add New Flight'}
                </h3>
                <p className="text-xs text-slate-500">Configure schedule, pricing & aircraft</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={loading}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Select Associated Search (Required for relationship) */}
            {!flight && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Linked Search <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={searchId}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="" disabled>
                    -- Select Flight Search Query --
                  </option>
                  {searches.map((s) => {
                    const src = typeof s.source_airport_id === 'object' ? (s.source_airport_id as any)?.iata_code : s.source_airport_id;
                    const dest = typeof s.destination_airport_id === 'object' ? (s.destination_airport_id as any)?.iata_code : s.destination_airport_id;
                    return (
                      <option key={s._id} value={s._id}>
                        {src} → {dest} ({s.travel_date}) — ID: {s._id.slice(-6)}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Airline <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={airline}
                  onChange={(e) => setAirline(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {commonAirlines.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Flight Number
                </label>
                <input
                  type="text"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. 6E-204"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm uppercase font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Departure Airport <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={departureAirport}
                  onChange={(e) => setDepartureAirport(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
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
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Arrival Airport <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={arrivalAirport}
                  onChange={(e) => setArrivalAirport(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Departure Date & Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={departureTime}
                  onChange={(e) => handleDepartureTimeChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Arrival Date & Time <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={arrivalTime}
                  onChange={(e) => handleArrivalTimeChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Duration (Minutes) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  ≈ {Math.floor(durationMinutes / 60)}h {durationMinutes % 60}m
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Price (₹ INR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm font-semibold">₹</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(parseInt(e.target.value, 10) || 0)}
                    className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Stops
                </label>
                <select
                  value={stops}
                  onChange={(e) => setStops(parseInt(e.target.value, 10))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value={0}>Non-stop (Direct)</option>
                  <option value={1}>1 Stop</option>
                  <option value={2}>2+ Stops</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Aircraft Model
                </label>
                <input
                  type="text"
                  value={aircraft}
                  onChange={(e) => setAircraft(e.target.value)}
                  placeholder="e.g. Airbus A320neo"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 mt-6 sticky bottom-0 bg-white">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold rounded-xl transition-all shadow-sm shadow-blue-200 flex items-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : null}
                <span>{flight ? 'Update Flight' : 'Add Flight'}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
