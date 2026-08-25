import React, { useState, useEffect } from 'react';
import {
  History,
  Search as SearchIcon,
  Plane,
  Eye,
  Trash2,
  Calendar,
  ArrowRight,
  PlusCircle,
  Filter,
} from 'lucide-react';
import { searchService } from '../services/searchService';
import { Search } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

interface SearchesPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const SearchesPage: React.FC<SearchesPageProps> = ({ onNavigate }) => {
  const { success, error } = useToast();
  const [searches, setSearches] = useState<Search[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  // Filters
  const [filterSource, setFilterSource] = useState('');
  const [filterDest, setFilterDest] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  // Deletion modal
  const [deleteTarget, setDeleteTarget] = useState<Search | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSearches = async (page = 1) => {
    try {
      setLoading(true);
      const res = await searchService.getAll({
        source: filterSource || undefined,
        destination: filterDest || undefined,
        travelDate: filterDate || undefined,
        page,
        limit: pagination.limit,
        sortBy,
        order,
      });
      setSearches(res.data);
      setPagination(res.pagination);
    } catch (err: any) {
      error('Failed to Load Searches', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSearches(1);
  }, [filterSource, filterDest, filterDate, sortBy, order]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      const result = await searchService.delete(deleteTarget._id);
      success(
        'Search Deleted',
        `Search and ${result.deletedFlightsCount} associated flight(s) were deleted successfully.`
      );
      setDeleteTarget(null);
      loadSearches(pagination.page);
    } catch (err: any) {
      error('Delete Failed', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Search History</h2>
          <p className="text-sm text-slate-500 mt-1">
            Historical flight searches with relational flight counts and cascading deletion support.
          </p>
        </div>

        <button
          onClick={() => onNavigate('search-create')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-blue-200"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Flight Search</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Filters:</span>
        </div>

        <input
          type="text"
          maxLength={3}
          value={filterSource}
          onChange={(e) => setFilterSource(e.target.value.toUpperCase())}
          placeholder="Origin (e.g. MAA)"
          className="w-32 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="text"
          maxLength={3}
          value={filterDest}
          onChange={(e) => setFilterDest(e.target.value.toUpperCase())}
          placeholder="Dest (e.g. DEL)"
          className="w-32 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {(filterSource || filterDest || filterDate) && (
          <button
            onClick={() => {
              setFilterSource('');
              setFilterDest('');
              setFilterDate('');
            }}
            className="text-xs text-rose-600 hover:underline font-semibold ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Searches Table */}
      {loading ? (
        <LoadingSpinner message="Fetching search history from MongoDB..." />
      ) : searches.length === 0 ? (
        <EmptyState
          title="No Searches Found"
          description="There are no flight search queries matching your filter. Create a new search to start."
          actionText="Create Flight Search"
          onAction={() => onNavigate('search-create')}
          icon="search"
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Search ID</th>
                  <th className="py-3.5 px-6">From</th>
                  <th className="py-3.5 px-6">To</th>
                  <th className="py-3.5 px-6">Travel Date</th>
                  <th className="py-3.5 px-6">Flights</th>
                  <th className="py-3.5 px-6">Lowest Fare</th>
                  <th className="py-3.5 px-6">Searched At</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {searches.map((search) => {
                  const src = typeof search.source_airport_id === 'object' ? (search.source_airport_id as any)?.iata_code : search.source_airport_id;
                  const dest = typeof search.destination_airport_id === 'object' ? (search.destination_airport_id as any)?.iata_code : search.destination_airport_id;
                  const srcCity = typeof search.source_airport_id === 'object' ? (search.source_airport_id as any)?.city : '';
                  const destCity = typeof search.destination_airport_id === 'object' ? (search.destination_airport_id as any)?.city : '';

                  return (
                    <tr key={search._id} className="hover:bg-blue-50/40 transition-colors group">
                      <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-600">
                        <span className="bg-slate-100 px-2 py-1 rounded-md text-slate-700">
                          {search._id.slice(-8)}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span className="text-blue-600 font-mono">{src}</span>
                          {srcCity && <span className="text-xs text-slate-400 font-normal">({srcCity})</span>}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span className="text-blue-600 font-mono">{dest}</span>
                          {destCity && <span className="text-xs text-slate-400 font-normal">({destCity})</span>}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{search.travel_date}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-800">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                          {search.flightCount || 0} flight{search.flightCount === 1 ? '' : 's'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-extrabold text-emerald-600">
                        {search.minPrice ? `₹${search.minPrice.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                        {new Date(search.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onNavigate('search-details', { searchId: search._id })}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-all shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            onClick={() => setDeleteTarget(search)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                            title="Delete Search"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total searches)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => loadSearches(pagination.page - 1)}
                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-xs font-semibold rounded-xl border border-slate-200"
                >
                  Previous
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => loadSearches(pagination.page + 1)}
                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-xs font-semibold rounded-xl border border-slate-200"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cascading Deletion Confirmation Dialog */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Search & Associated Flights?"
        message="This action will perform a cascading delete in MongoDB."
        bullets={[
          'Search document record',
          `All ${deleteTarget?.flightCount || 0} flight(s) associated with this search query`,
        ]}
        confirmText="Confirm Delete"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};
