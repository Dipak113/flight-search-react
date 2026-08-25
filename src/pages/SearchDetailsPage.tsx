import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Plane,
  Calendar,
  Clock,
  DollarSign,
  PlusCircle,
  ArrowUpDown,
  Trash2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { searchService } from '../services/searchService';
import { flightService } from '../services/flightService';
import { airportService } from '../services/airportService';
import { Search, Flight, Airport } from '../types';
import { FlightCard } from '../components/FlightCard';
import { FlightModal } from '../components/FlightModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

interface SearchDetailsPageProps {
  searchId: string;
  onNavigate: (tab: any, params?: any) => void;
}

export const SearchDetailsPage: React.FC<SearchDetailsPageProps> = ({
  searchId,
  onNavigate,
}) => {
  const { success, error } = useToast();
  const [search, setSearch] = useState<Search | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'price' | 'duration' | 'departure'>('price');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals
  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null);
  const [deleteFlightTarget, setDeleteFlightTarget] = useState<Flight | null>(null);
  const [isDeletingFlight, setIsDeletingFlight] = useState(false);
  const [bookingModalFlight, setBookingModalFlight] = useState<Flight | null>(null);

  const loadSearchData = async () => {
    try {
      setLoading(true);
      const [searchData, airportsData] = await Promise.all([
        searchService.getById(searchId),
        airportService.getAll(),
      ]);
      setSearch(searchData);
      setAirports(airportsData);

      // Fetch sorted flights for this search
      const flightsData = await searchService.getFlights(searchId, sortBy, sortOrder);
      setFlights(flightsData);
    } catch (err: any) {
      error('Failed to load search details', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchId) {
      loadSearchData();
    }
  }, [searchId, sortBy, sortOrder]);

  const handleSaveFlight = async (flightData: any) => {
    if (editingFlight) {
      await flightService.update(editingFlight._id, flightData);
      success('Flight Updated', `Updated flight ${flightData.airline}`);
    } else {
      await flightService.create(flightData);
      success('Flight Added', `Added flight ${flightData.airline} to this search`);
    }
    loadSearchData();
  };

  const handleConfirmDeleteFlight = async () => {
    if (!deleteFlightTarget) return;
    try {
      setIsDeletingFlight(true);
      await flightService.delete(deleteFlightTarget._id);
      success('Flight Deleted', 'Removed flight from database');
      setDeleteFlightTarget(null);
      loadSearchData();
    } catch (err: any) {
      error('Delete Flight Failed', err.message);
    } finally {
      setIsDeletingFlight(false);
    }
  };

  if (loading || !search) {
    return <LoadingSpinner message="Retrieving search query & flight inventory..." />;
  }

  const srcAirport = typeof search.source_airport_id === 'object' ? search.source_airport_id : null;
  const destAirport = typeof search.destination_airport_id === 'object' ? search.destination_airport_id : null;
  const srcCode = srcAirport?.iata_code || String(search.source_airport_id);
  const destCode = destAirport?.iata_code || String(search.destination_airport_id);

  const formattedDate = new Date(search.travel_date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6 pb-16">
      {/* Back Button */}
      <button
        onClick={() => onNavigate('searches')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Search History</span>
      </button>

      {/* Hero Route Banner */}
      <div className="bg-linear-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-blue-400 mb-2">
              <span>SEARCH ID: {search._id}</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{flights.length} Flights Available</span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight">{srcCode}</h2>
              <div className="flex items-center px-2">
                <div className="w-12 sm:w-20 border-t-2 border-dashed border-blue-400 relative">
                  <Plane className="w-4 h-4 text-blue-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform rotate-90" />
                </div>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight">{destCode}</h2>
            </div>

            <p className="text-sm text-slate-300 mt-2 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span className="font-semibold">{formattedDate}</span>
              {(srcAirport?.city || destAirport?.city) && (
                <span className="text-slate-400">
                  ({srcAirport?.city || srcCode} to {destAirport?.city || destCode})
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => {
                setEditingFlight(null);
                setIsFlightModalOpen(true);
              }}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Flight to this Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sorting & Filter Controls Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <span>Sort Flights By:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSortBy('price');
              setSortOrder('asc');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              sortBy === 'price'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Lowest Price
          </button>
          <button
            onClick={() => {
              setSortBy('duration');
              setSortOrder('asc');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              sortBy === 'duration'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Shortest Duration
          </button>
          <button
            onClick={() => {
              setSortBy('departure');
              setSortOrder('asc');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              sortBy === 'departure'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Earliest Departure
          </button>
        </div>
      </div>

      {/* Flight Cards List */}
      {flights.length === 0 ? (
        <EmptyState
          title="No Flights for this Search"
          description="There are currently no flights added for this specific search route. Click 'Add Flight' to add one."
          actionText="Add Flight Now"
          onAction={() => {
            setEditingFlight(null);
            setIsFlightModalOpen(true);
          }}
        />
      ) : (
        <div className="space-y-4">
          {flights.map((flight) => (
            <FlightCard
              key={flight._id}
              flight={flight}
              onEdit={(f) => {
                setEditingFlight(f);
                setIsFlightModalOpen(true);
              }}
              onDelete={(f) => setDeleteFlightTarget(f)}
              onBook={(f) => setBookingModalFlight(f)}
              showActions={true}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Flight Modal */}
      <FlightModal
        isOpen={isFlightModalOpen}
        flight={editingFlight}
        searches={[search]}
        airports={airports}
        defaultSearchId={search._id}
        defaultDepartureAirport={srcCode}
        defaultArrivalAirport={destCode}
        onClose={() => setIsFlightModalOpen(false)}
        onSubmit={handleSaveFlight}
      />

      {/* Delete Flight Modal */}
      <ConfirmModal
        isOpen={!!deleteFlightTarget}
        title="Delete Flight Record?"
        message={`Are you sure you want to remove flight ${deleteFlightTarget?.flight_number || deleteFlightTarget?.airline} from this search?`}
        confirmText="Delete Flight"
        isLoading={isDeletingFlight}
        onConfirm={handleConfirmDeleteFlight}
        onClose={() => setDeleteFlightTarget(null)}
      />

      {/* Booking simulation modal */}
      {bookingModalFlight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Flight Selected!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Booking simulation for {bookingModalFlight.airline} ({bookingModalFlight.flight_number})
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl my-5 text-left border border-slate-200/80 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Route:</span>
                <span className="font-bold text-slate-900">{bookingModalFlight.departure_airport} → {bookingModalFlight.arrival_airport}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Departure:</span>
                <span className="font-semibold text-slate-800">{new Date(bookingModalFlight.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Total Price:</span>
                <span className="font-bold text-emerald-600 text-sm">₹{bookingModalFlight.price.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={() => setBookingModalFlight(null)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
