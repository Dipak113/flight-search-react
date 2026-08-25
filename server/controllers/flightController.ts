import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Flight from '../models/Flight';
import Search from '../models/Search';
import Airport from '../models/Airport';

// GET /api/flights
export async function getFlights(req: Request, res: Response): Promise<void> {
  try {
    const {
      source,
      destination,
      airline,
      minPrice,
      maxPrice,
      maxDuration,
      stops,
      page = '1',
      limit = '25',
      sortBy = 'departure_time',
      sortOrder = 'asc',
    } = req.query;

    const filter: any = {};

    if (source && typeof source === 'string' && source.trim()) {
      filter.departure_airport = source.trim().toUpperCase();
    }

    if (destination && typeof destination === 'string' && destination.trim()) {
      filter.arrival_airport = destination.trim().toUpperCase();
    }

    if (airline && typeof airline === 'string' && airline.trim()) {
      filter.airline = new RegExp(airline.trim(), 'i');
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (maxDuration) {
      filter.duration_minutes = { $lte: Number(maxDuration) };
    }

    if (stops !== undefined && stops !== '') {
      filter.stops = Number(stops);
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(String(limit), 10) || 25));
    const skip = (pageNum - 1) * limitNum;

    // Sorting field mapping
    let sortField = String(sortBy);
    if (sortField === 'duration') sortField = 'duration_minutes';
    if (sortField === 'departure') sortField = 'departure_time';
    if (sortField === 'arrival') sortField = 'arrival_time';

    const order = sortOrder === 'desc' ? -1 : 1;

    const [flights, total] = await Promise.all([
      Flight.find(filter)
        .populate({
          path: 'search_id',
          populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }],
        })
        .sort({ [sortField]: order })
        .skip(skip)
        .limit(limitNum),
      Flight.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: flights,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch flights',
    });
  }
}

// GET /api/flights/search
export async function searchFlights(req: Request, res: Response): Promise<void> {
  try {
    const {
      source,
      destination,
      travelDate,
      airline,
      minPrice,
      maxPrice,
      maxDuration,
      sortBy = 'price',
      sortOrder = 'asc',
    } = req.query;

    const filter: any = {};

    if (source && typeof source === 'string' && source.trim()) {
      filter.departure_airport = source.trim().toUpperCase();
    }

    if (destination && typeof destination === 'string' && destination.trim()) {
      filter.arrival_airport = destination.trim().toUpperCase();
    }

    if (airline && typeof airline === 'string' && airline.trim()) {
      const airlinesArr = airline.split(',').map((a) => a.trim());
      filter.airline = { $in: airlinesArr.map((a) => new RegExp(`^${a}$`, 'i')) };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (maxDuration) {
      filter.duration_minutes = { $lte: Number(maxDuration) };
    }

    if (travelDate && typeof travelDate === 'string' && travelDate.trim()) {
      const dateStr = travelDate.trim().substring(0, 10);
      const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
      const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);
      filter.departure_time = { $gte: startOfDay, $lte: endOfDay };
    }

    let sortField = String(sortBy);
    if (sortField === 'duration') sortField = 'duration_minutes';
    if (sortField === 'departure_time' || sortField === 'departure') sortField = 'departure_time';

    const order = sortOrder === 'desc' ? -1 : 1;

    const flights = await Flight.find(filter)
      .populate('search_id')
      .sort({ [sortField]: order });

    res.status(200).json({
      success: true,
      count: flights.length,
      data: flights,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Flight search query failed',
    });
  }
}

// GET /api/searches/:searchId/flights
export async function getFlightsBySearchId(req: Request, res: Response): Promise<void> {
  try {
    const { searchId } = req.params;
    const { sortBy = 'price', sortOrder = 'asc' } = req.query;

    if (!mongoose.Types.ObjectId.isValid(searchId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid Search ID format',
      });
      return;
    }

    const search = await Search.findById(searchId)
      .populate('source_airport_id')
      .populate('destination_airport_id');

    if (!search) {
      res.status(404).json({
        success: false,
        message: 'Search not found',
      });
      return;
    }

    let sortField = String(sortBy);
    if (sortField === 'duration') sortField = 'duration_minutes';
    if (sortField === 'departure') sortField = 'departure_time';

    const order = sortOrder === 'desc' ? -1 : 1;

    const flights = await Flight.find({ search_id: searchId }).sort({ [sortField]: order });

    res.status(200).json({
      success: true,
      search,
      count: flights.length,
      data: flights,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch flights for search',
    });
  }
}

// GET /api/flights/:id
export async function getFlightById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid Flight ID format',
      });
      return;
    }

    const flight = await Flight.findById(id).populate({
      path: 'search_id',
      populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }],
    });

    if (!flight) {
      res.status(404).json({
        success: false,
        message: 'Flight not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: flight,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch flight',
    });
  }
}

// POST /api/flights
export async function createFlight(req: Request, res: Response): Promise<void> {
  try {
    const {
      search_id,
      airline,
      departure_airport,
      arrival_airport,
      departure_time,
      arrival_time,
      duration_minutes,
      price,
      flight_number,
      stops = 0,
      aircraft,
    } = req.body;

    // Validation
    if (!search_id) {
      res.status(400).json({ success: false, message: 'search_id is required' });
      return;
    }

    if (!mongoose.Types.ObjectId.isValid(search_id)) {
      res.status(400).json({ success: false, message: 'Invalid Search ID reference' });
      return;
    }

    const searchExists = await Search.findById(search_id);
    if (!searchExists) {
      res.status(404).json({ success: false, message: 'Associated Search ID does not exist' });
      return;
    }

    if (!airline || !airline.trim()) {
      res.status(400).json({ success: false, message: 'Airline is required' });
      return;
    }

    if (!departure_airport || !arrival_airport) {
      res.status(400).json({ success: false, message: 'Departure and arrival airports are required' });
      return;
    }

    const depCode = departure_airport.trim().toUpperCase();
    const arrCode = arrival_airport.trim().toUpperCase();

    if (depCode === arrCode) {
      res.status(400).json({ success: false, message: 'Departure and arrival airports cannot be identical' });
      return;
    }

    if (!departure_time || !arrival_time) {
      res.status(400).json({ success: false, message: 'Departure and arrival dates & times are required' });
      return;
    }

    const depDate = new Date(departure_time);
    const arrDate = new Date(arrival_time);

    if (isNaN(depDate.getTime()) || isNaN(arrDate.getTime())) {
      res.status(400).json({ success: false, message: 'Invalid departure or arrival time format' });
      return;
    }

    const numDuration = Number(duration_minutes);
    if (isNaN(numDuration) || numDuration <= 0) {
      res.status(400).json({ success: false, message: 'Duration must be greater than 0 minutes' });
      return;
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      res.status(400).json({ success: false, message: 'Price cannot be negative' });
      return;
    }

    const flight = await Flight.create({
      search_id,
      flight_number: flight_number?.trim() || undefined,
      airline: airline.trim(),
      departure_airport: depCode,
      arrival_airport: arrCode,
      departure_time: depDate,
      arrival_time: arrDate,
      duration_minutes: numDuration,
      price: numPrice,
      stops: Number(stops) || 0,
      aircraft: aircraft?.trim() || 'Airbus A320neo',
    });

    res.status(201).json({
      success: true,
      message: 'Flight added successfully',
      data: flight,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create flight',
    });
  }
}

// PUT /api/flights/:id
export async function updateFlight(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const {
      airline,
      departure_airport,
      arrival_airport,
      departure_time,
      arrival_time,
      duration_minutes,
      price,
      flight_number,
      stops,
      aircraft,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid Flight ID' });
      return;
    }

    const flight = await Flight.findById(id);
    if (!flight) {
      res.status(404).json({ success: false, message: 'Flight not found' });
      return;
    }

    if (airline) flight.airline = airline.trim();
    if (departure_airport) flight.departure_airport = departure_airport.trim().toUpperCase();
    if (arrival_airport) flight.arrival_airport = arrival_airport.trim().toUpperCase();
    if (flight_number !== undefined) flight.flight_number = flight_number.trim();
    if (stops !== undefined) flight.stops = Number(stops);
    if (aircraft !== undefined) flight.aircraft = aircraft.trim();

    if (departure_time) {
      const depDate = new Date(departure_time);
      if (isNaN(depDate.getTime())) {
        res.status(400).json({ success: false, message: 'Invalid departure time' });
        return;
      }
      flight.departure_time = depDate;
    }

    if (arrival_time) {
      const arrDate = new Date(arrival_time);
      if (isNaN(arrDate.getTime())) {
        res.status(400).json({ success: false, message: 'Invalid arrival time' });
        return;
      }
      flight.arrival_time = arrDate;
    }

    if (duration_minutes !== undefined) {
      const d = Number(duration_minutes);
      if (isNaN(d) || d <= 0) {
        res.status(400).json({ success: false, message: 'Duration must be greater than 0' });
        return;
      }
      flight.duration_minutes = d;
    }

    if (price !== undefined) {
      const p = Number(price);
      if (isNaN(p) || p < 0) {
        res.status(400).json({ success: false, message: 'Price cannot be negative' });
        return;
      }
      flight.price = p;
    }

    await flight.save();

    res.status(200).json({
      success: true,
      message: 'Flight updated successfully',
      data: flight,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update flight',
    });
  }
}

// DELETE /api/flights/:id
export async function deleteFlight(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Invalid Flight ID' });
      return;
    }

    const flight = await Flight.findByIdAndDelete(id);
    if (!flight) {
      res.status(404).json({ success: false, message: 'Flight not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Flight deleted successfully',
      data: { id },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete flight',
    });
  }
}
