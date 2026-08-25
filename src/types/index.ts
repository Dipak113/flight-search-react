export interface Airport {
  _id: string;
  iata_code: string;
  name?: string;
  city?: string;
  country?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Search {
  _id: string;
  source_airport_id: Airport | string;
  destination_airport_id: Airport | string;
  travel_date: string;
  search_timestamp: string;
  flightCount?: number;
  minPrice?: number | null;
  airlines?: string[];
  flights?: Flight[];
  createdAt: string;
  updatedAt: string;
}

export interface Flight {
  _id: string;
  search_id: Search | string;
  flight_number?: string;
  airline: string;
  departure_airport: string;
  arrival_airport: string;
  departure_time: string;
  arrival_time: string;
  duration_minutes: number;
  price: number;
  stops?: number;
  aircraft?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AirlineStat {
  airline: string;
  count: number;
  avgPrice: number;
  minPrice: number;
}

export interface SearchDateStat {
  date: string;
  searches: number;
}

export interface DashboardStats {
  totalAirports: number;
  totalSearches: number;
  totalFlights: number;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  avgDuration: number;
  cheapestFlight?: Flight;
  airlineBreakdown: AirlineStat[];
  recentSearches: Search[];
  recentFlights: Flight[];
  searchesByDate: SearchDateStat[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type NavTab =
  | 'dashboard'
  | 'airports'
  | 'search-create'
  | 'searches'
  | 'search-details'
  | 'flight-create'
  | 'flights'
  | 'flight-explorer';

