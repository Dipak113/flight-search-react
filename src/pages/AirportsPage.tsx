import React, { useState, useEffect } from 'react';
import {
  Building2,
  PlusCircle,
  Search,
  Edit2,
  Trash2,
  ArrowUpDown,
  Sparkles,
  MapPin,
  Globe,
} from 'lucide-react';
import { airportService } from '../services/airportService';
import { Airport } from '../types';
import { AirportModal } from '../components/AirportModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

export const AirportsPage: React.FC = () => {
  const { success, error } = useToast();
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAirport, setEditingAirport] = useState<Airport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Airport | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadAirports = async () => {
    try {
      setLoading(true);
      const data = await airportService.getAll(searchQuery, 'iata_code', sortOrder);
      setAirports(data);
    } catch (err: any) {
      error('Failed to Load Airports', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadAirports();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery, sortOrder]);

  const handleOpenAdd = () => {
    setEditingAirport(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (airport: Airport) => {
    setEditingAirport(airport);
    setIsModalOpen(true);
  };

  const handleSaveAirport = async (formData: {
    iata_code: string;
    name?: string;
    city?: string;
    country?: string;
  }) => {
    if (editingAirport) {
      await airportService.update(editingAirport._id, formData);
      success('Airport Updated', `Updated airport ${formData.iata_code}`);
    } else {
      await airportService.create(formData);
      success('Airport Created', `Added ${formData.iata_code} to MongoDB registry`);
    }
    loadAirports();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await airportService.delete(deleteTarget._id);
      success('Airport Deleted', `Removed ${deleteTarget.iata_code} from database`);
      setDeleteTarget(null);
      loadAirports();
    } catch (err: any) {
      error('Cannot Delete Airport', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleSort = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Airport Registry Management</h2>
          <p className="text-sm text-slate-500 mt-1">
            Maintain unique 3-letter IATA airport codes in the MongoDB <span className="font-mono text-blue-600 font-semibold">airports</span> collection.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-blue-200"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Airport</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by IATA code, city, name..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={toggleSort}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>Sort: {sortOrder === 'asc' ? 'IATA (A-Z)' : 'IATA (Z-A)'}</span>
          </button>
        </div>
      </div>

      {/* Airport Table */}
      {loading ? (
        <LoadingSpinner message="Fetching airports from MongoDB..." />
      ) : airports.length === 0 ? (
        <EmptyState
          title="No Airports Found"
          description={
            searchQuery
              ? `No airports match query "${searchQuery}". Try adding it.`
              : 'The airport registry is currently empty. Add airports to create flight routes.'
          }
          actionText="Add New Airport"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">IATA Code</th>
                  <th className="py-3.5 px-6">City</th>
                  <th className="py-3.5 px-6">Airport Name</th>
                  <th className="py-3.5 px-6">Country</th>
                  <th className="py-3.5 px-6">Registered On</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {airports.map((airport) => (
                  <tr key={airport._id} className="hover:bg-blue-50/40 transition-colors group">
                    <td className="py-4 px-6 font-mono font-black text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                          {airport.iata_code}
                        </div>
                        <span className="text-base tracking-wide">{airport.iata_code}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{airport.city || '—'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600 max-w-xs truncate">
                      {airport.name || '—'}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-slate-400" />
                        <span>{airport.country || 'India'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                      {new Date(airport.createdAt).toLocaleDateString([], {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(airport)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Airport"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(airport)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Airport"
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

      {/* Add / Edit Airport Modal */}
      <AirportModal
        isOpen={isModalOpen}
        airport={editingAirport}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveAirport}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title={`Delete Airport ${deleteTarget?.iata_code}?`}
        message={`Are you sure you want to delete airport ${deleteTarget?.iata_code} (${deleteTarget?.city || ''}) from the MongoDB registry?`}
        bullets={['Airport IATA registration document']}
        confirmText="Delete Airport"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};
