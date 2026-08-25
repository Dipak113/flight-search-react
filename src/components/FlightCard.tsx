import React from 'react';
import { Plane, Clock, ShieldCheck, ArrowRight, Trash2, Edit2 } from 'lucide-react';
import { Flight } from '../types';

interface FlightCardProps {
  flight: Flight;
  onEdit?: (flight: Flight) => void;
  onDelete?: (flight: Flight) => void;
  onBook?: (flight: Flight) => void;
  showActions?: boolean;
}

export const FlightCard: React.FC<FlightCardProps> = ({
  flight,
  onEdit,
  onDelete,
  onBook,
  showActions = true,
}) => {
  const depDate = new Date(flight.departure_time);
  const arrDate = new Date(flight.arrival_time);

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const hours = Math.floor(flight.duration_minutes / 60);
  const mins = flight.duration_minutes % 60;

  // Airline color / badge styling
  const getAirlineBadge = (airline: string) => {
    const norm = airline.toLowerCase();
    if (norm.includes('indigo')) {
      return { bg: 'bg-blue-50 text-blue-700 border-blue-200', tag: '6E' };
    }
    if (norm.includes('air india')) {
      return { bg: 'bg-red-50 text-red-700 border-red-200', tag: 'AI' };
    }
    if (norm.includes('vistara')) {
      return { bg: 'bg-purple-50 text-purple-700 border-purple-200', tag: 'UK' };
    }
    if (norm.includes('akasa')) {
      return { bg: 'bg-orange-50 text-orange-700 border-orange-200', tag: 'QP' };
    }
    if (norm.includes('spicejet')) {
      return { bg: 'bg-amber-50 text-amber-700 border-amber-200', tag: 'SG' };
    }
    return { bg: 'bg-slate-50 text-slate-700 border-slate-200', tag: 'FL' };
  };

  const badge = getAirlineBadge(flight.airline);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-200 p-5 group">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Airline & Flight Info */}
        <div className="flex items-center gap-3.5 min-w-[200px]">
          <div className={`w-11 h-11 rounded-xl border flex items-center justify-center font-bold text-sm ${badge.bg}`}>
            {badge.tag}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-base">{flight.airline}</span>
              {flight.flight_number && (
                <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  {flight.flight_number}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              <span>{flight.aircraft || 'Commercial Jet'}</span>
              <span>•</span>
              <span className="text-emerald-600 font-medium flex items-center gap-0.5">
                <ShieldCheck className="w-3 h-3" /> Refundable
              </span>
            </p>
          </div>
        </div>

        {/* Schedule & Route Timeline */}
        <div className="flex-1 flex items-center justify-between md:justify-center gap-6 px-2">
          {/* Departure */}
          <div className="text-left md:text-right">
            <p className="text-xl font-extrabold text-slate-900 tracking-tight">{formatTime(depDate)}</p>
            <p className="text-sm font-bold text-slate-700">{flight.departure_airport}</p>
            <p className="text-[11px] text-slate-400">{formatDate(depDate)}</p>
          </div>

          {/* Flight Path Graphic */}
          <div className="flex flex-col items-center min-w-[120px] max-w-[160px] flex-1">
            <span className="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {hours}h {mins > 0 ? `${mins}m` : ''}
            </span>
            <div className="w-full relative flex items-center">
              <div className="w-2 h-2 rounded-full border-2 border-blue-600 bg-white shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-slate-300 relative mx-1">
                <Plane className="w-3.5 h-3.5 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform rotate-90" />
              </div>
              <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
            </div>
            <span className="text-[10px] font-medium text-slate-400 mt-1">
              {flight.stops === 0 ? 'Direct (Non-stop)' : `${flight.stops} Stop`}
            </span>
          </div>

          {/* Arrival */}
          <div className="text-right md:text-left">
            <p className="text-xl font-extrabold text-slate-900 tracking-tight">{formatTime(arrDate)}</p>
            <p className="text-sm font-bold text-slate-700">{flight.arrival_airport}</p>
            <p className="text-[11px] text-slate-400">{formatDate(arrDate)}</p>
          </div>
        </div>

        {/* Pricing & Actions */}
        <div className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 min-w-[210px]">
          <div className="text-left md:text-right">
            <p className="text-2xl font-black text-slate-900 tracking-tight">
              ₹{flight.price.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-slate-400 font-medium">per adult / all taxes incl.</p>
          </div>

          <div className="flex items-center gap-2">
            {onBook && (
              <button
                onClick={() => onBook(flight)}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs shadow-blue-200 flex items-center gap-1"
              >
                <span>Select</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {showActions && (
              <div className="flex items-center gap-1">
                {onEdit && (
                  <button
                    onClick={() => onEdit(flight)}
                    title="Edit Flight"
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => onDelete(flight)}
                    title="Delete Flight"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
