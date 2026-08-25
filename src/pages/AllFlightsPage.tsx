import React, { useState, useEffect } from 'react';
import {
  Plane,
  PlusCircle,
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { flightService } from '../services/flightService';
import { airportService } from '../services/airportService';
import { searchService } from '../services/searchService';
import { Flight, Airport, Search as SearchType } from '../types';
import { FlightCard } from '../components/FlightCard';
import { FlightModal } from '../components/FlightModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

interface AllFlightsPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const AllFlightsPage: React.FC<AllFlightsPageProps> = ({ onNavigate }) => {
  const { success, error } = useToast();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [searches, setSearches] = useState<SearchType[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  // Filters
  const [sourceFilter, setSourceFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [airlineFilter, setAirlineFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [maxDuration, setMaxDuration] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState('departure');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  // Modals
  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Flight | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const commonAirlines = ['IndiGo', 'Air India', 'Vistara', 'Akasa Air', 'SpiceJet'];

  const loadFlights = async (page = 1) => {
    try {
      setLoading(true);
      const [flightsRes, airportsData, searchesRes] = await Promise.all([
        flightService.getAll({
          source: sourceFilter || undefined,
          destination: destFilter || undefined,
          airline: airlineFilter || undefined,
          maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
          maxDuration: maxDuration !== '' ? Number(maxDuration) : undefined,
          page,
          limit: pagination.limit,
          sortBy,
          sortOrder,
        }),
        airportService.getAll(),
        searchService.getAll({ limit: 50 }),
      ]);

      setFlights(flightsRes.data);
      setPagination(flightsRes.pagination);
      setAirports(airportsData);
      setSearches(searchesRes.data);
    } catch (err: any) {
      error('Failed to load flights', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlights(1);
  }, [sourceFilter, destFilter, airlineFilter, maxPrice, maxDuration, sortBy, sortOrder]);

  const handleSaveFlight = async (data: any) => {
    if (editingFlight) {
      await flightService.update(editingFlight._id, data);
      success('Flight Updated', `Updated flight ${data.flight_number || data.airline}`);
    } else {
      await flightService.create(data);
      success('Flight Added', `Added ${data.airline} flight`);
    }
    loadFlights(pagination.page);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await flightService.delete(deleteTarget._id);
      success('Flight Deleted', 'Removed flight from database');
      setDeleteTarget(null);
      loadFlights(pagination.page);
    } catch (err: any) {
      error('Delete Failed', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSourceFilter('');
    setDestFilter('');
    setAirlineFilter('');
    setMaxPrice('');
    setMaxDuration('');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">All Active Flights</h2>
          <p className="text-sm text-slate-500 mt-1">
            Global airline flight inventory with relational Search references and real-time MongoDB indexing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'cards' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'table' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              setEditingFlight(null);
              setIsFlightModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-blue-200"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Flight</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Panel */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-blue-600" />
            <span>Search & Filter Criteria</span>
          </div>

          {(sourceFilter || destFilter || airlineFilter || maxPrice !== '' || maxDuration !== '') && (
            <button
              onClick={handleClearFilters}
              className="text-xs text-rose-600 hover:underline font-semibold"
            >
              Reset All Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {/* Origin */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Origin (From)
            </label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Origins</option>
              {airports.map((a) => (
                <option key={a._id} value={a.iata_code}>
                  {a.iata_code} {a.city ? `- ${a.city}` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Destination */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Destination (To)
            </label>
            <select
              value={destFilter}
              onChange={(e) => setDestFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Destinations</option>
              {airports.map((a) => (
                <option key={a._id} value={a.iata_code}>
                  {a.iata_code} {a.city ? `- ${a.city}` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Airline */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Airline
            </label>
            <select
              value={airlineFilter}
              onChange={(e) => setAirlineFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Airlines</option>
              {commonAirlines.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Max Price */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Max Price (₹)
            </label>
            <input
              type="number"
              min={0}
              placeholder="e.g. 6000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Sort By
            </label>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [f, o] = e.target.value.split('-');
                setSortBy(f);
                setSortOrder(o);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="price-asc">Price (Lowest first)</option>
              <option value="price-desc">Price (Highest first)</option>
              <option value="duration-asc">Duration (Fastest)</option>
              <option value="departure-asc">Departure (Earliest)</option>
              <option value="departure-desc">Departure (Latest)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Flights Content */}
      {loading ? (
        <LoadingSpinner message="Querying flights collection in MongoDB..." />
      ) : flights.length === 0 ? (
        <EmptyState
          title="No Flights Found"
          description="There are no flights matching your selected search criteria. Try modifying your filters or add a new flight."
          actionText="Add New Flight"
          onAction={() => {
            setEditingFlight(null);
            setIsFlightModalOpen(true);
          }}
        />
      ) : viewMode === 'cards' ? (
        /* Cards View */
        <div className="space-y-4">
          {flights.map((flight) => (
            <FlightCard
              key={flight._id}
              flight={flight}
              onEdit={(f) => {
                setEditingFlight(f);
                setIsFlightModalOpen(true);
              }}
              onDelete={(f) => setDeleteTarget(f)}
              showActions={true}
            />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Flight / Airline</th>
                  <th className="py-3.5 px-6">Route</th>
                  <th className="py-3.5 px-6">Departure</th>
                  <th className="py-3.5 px-6">Arrival</th>
                  <th className="py-3.5 px-6">Duration</th>
                  <th className="py-3.5 px-6">Price</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {flights.map((flight) => (
                  <tr key={flight._id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{flight.airline}</div>
                      <div className="text-xs font-mono text-slate-400">{flight.flight_number || '—'}</div>
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-slate-800">
                      {flight.departure_airport} → {flight.arrival_airport}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-700 font-semibold">
                      {new Date(flight.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      <div className="text-[10px] text-slate-400 font-normal">
                        {new Date(flight.departure_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-700 font-semibold">
                      {new Date(flight.arrival_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      <div className="text-[10px] text-slate-400 font-normal">
                        {new Date(flight.arrival_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs font-semibold text-slate-600">
                      {Math.floor(flight.duration_minutes / 60)}h {flight.duration_minutes % 60}m
                    </td>
                    <td className="py-4 px-6 font-extrabold text-emerald-600 text-base">
                      ₹{flight.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditingFlight(flight);
                            setIsFlightModalOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Flight"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(flight)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Flight"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Showing Page {pagination.page} of {pagination.totalPages} ({pagination.total} total flights)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => loadFlights(pagination.page - 1)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-xs font-semibold rounded-xl border border-slate-200"
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadFlights(pagination.page + 1)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-xs font-semibold rounded-xl border border-slate-200"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Flight Modal */}
      <FlightModal
        isOpen={isFlightModalOpen}
        flight={editingFlight}
        searches={searches}
        airports={airports}
        onClose={() => setIsFlightModalOpen(false)}
        onSubmit={handleSaveFlight}
      />

      {/* Delete Flight Confirmation */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Flight?"
        message={`Are you sure you want to remove flight ${deleteTarget?.flight_number || deleteTarget?.airline} (${deleteTarget?.departure_airport} → ${deleteTarget?.arrival_airport})?`}
        confirmText="Delete Flight"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};
