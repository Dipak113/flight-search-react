import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Search from '../models/Search';
import Flight from '../models/Flight';
import Airport from '../models/Airport';

// GET /api/searches
export async function getSearches(req: Request, res: Response): Promise<void> {
  try {
    const { source, destination, travelDate, page = '1', limit = '20', sortBy = 'createdAt', order = 'desc' } = req.query;
    const filter: any = {};

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(String(limit), 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // Filter by travel date
    if (travelDate && typeof travelDate === 'string' && travelDate.trim()) {
      filter.travel_date = travelDate.trim();
    }

    // Filter by airport codes if provided
    if (source && typeof source === 'string') {
      const srcAirport = await Airport.findOne({ iata_code: source.trim().toUpperCase() });
      if (srcAirport) filter.source_airport_id = srcAirport._id;
    }

    if (destination && typeof destination === 'string') {
      const destAirport = await Airport.findOne({ iata_code: destination.trim().toUpperCase() });
      if (destAirport) filter.destination_airport_id = destAirport._id;
    }

    const sortOrder = order === 'asc' ? 1 : -1;

    const [searches, total] = await Promise.all([
      Search.find(filter)
        .populate('source_airport_id')
        .populate('destination_airport_id')
        .sort({ [String(sortBy)]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Search.countDocuments(filter),
    ]);

    // Attach flight counts and lowest price for each search
    const searchIds = searches.map((s) => s._id);
    const flightsAgg = await Flight.aggregate([
      { $match: { search_id: { $in: searchIds } } },
      {
        $group: {
          _id: '$search_id',
          flightCount: { $sum: 1 },
          minPrice: { $min: '$price' },
          airlines: { $addToSet: '$airline' },
        },
      },
    ]);

    const flightStatsMap = new Map(flightsAgg.map((item) => [item._id.toString(), item]));

    const enrichedSearches = searches.map((s) => {
      const stats = flightStatsMap.get(s._id.toString()) || { flightCount: 0, minPrice: null, airlines: [] };
      return {
        ...s.toObject(),
        flightCount: stats.flightCount,
        minPrice: stats.minPrice,
        airlines: stats.airlines,
      };
    });

    res.status(200).json({
      success: true,
      data: enrichedSearches,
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
      message: error.message || 'Failed to fetch searches',
    });
  }
}

// GET /api/searches/:id
export async function getSearchById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid Search ID format',
      });
      return;
    }

    const search = await Search.findById(id)
      .populate('source_airport_id')
      .populate('destination_airport_id');

    if (!search) {
      res.status(404).json({
        success: false,
        message: 'Flight search record not found',
      });
      return;
    }

    // Also fetch associated flights
    const flights = await Flight.find({ search_id: id }).sort({ price: 1 });

    res.status(200).json({
      success: true,
      data: {
        ...search.toObject(),
        flights,
        flightCount: flights.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch search details',
    });
  }
}

// Helper to generate realistic sample flights for a newly created search
function generateSampleFlightsForRoute(
  searchId: mongoose.Types.ObjectId,
  srcCode: string,
  destCode: string,
  travelDateStr: string
) {
  const airlines = [
    { name: 'IndiGo', code: '6E', basePrice: 4200 },
    { name: 'Air India', code: 'AI', basePrice: 4800 },
    { name: 'Vistara', code: 'UK', basePrice: 5600 },
    { name: 'Akasa Air', code: 'QP', basePrice: 3900 },
    { name: 'SpiceJet', code: 'SG', basePrice: 3700 },
  ];

  // Pick 3 to 5 realistic schedules throughout the day
  const timeslots = [
    { depH: 6, depM: 15, duration: 165 },
    { depH: 8, depM: 45, duration: 175 },
    { depH: 11, depM: 30, duration: 160 },
    { depH: 15, depM: 10, duration: 170 },
    { depH: 18, depM: 20, duration: 180 },
    { depH: 21, depM: 0, duration: 165 },
  ];

  const flights = [];
  const selectedSlots = timeslots.slice(0, 4);

  for (let i = 0; i < selectedSlots.length; i++) {
    const slot = selectedSlots[i];
    const airline = airlines[i % airlines.length];

    const depDate = new Date(`${travelDateStr}T00:00:00.000Z`);
    depDate.setUTCHours(slot.depH, slot.depM, 0, 0);

    const arrDate = new Date(depDate.getTime() + slot.duration * 60 * 1000);
    const priceVariance = (i * 350) + Math.floor(Math.random() * 400);

    flights.push({
      search_id: searchId,
      flight_number: `${airline.code}-${Math.floor(100 + Math.random() * 899)}`,
      airline: airline.name,
      departure_airport: srcCode,
      arrival_airport: destCode,
      departure_time: depDate,
      arrival_time: arrDate,
      duration_minutes: slot.duration,
      price: airline.basePrice + priceVariance,
      stops: i === 3 ? 1 : 0,
      aircraft: i % 2 === 0 ? 'Airbus A320neo' : 'Boeing 737 MAX',
    });
  }

  return flights;
}

// POST /api/searches
export async function createSearch(req: Request, res: Response): Promise<void> {
  try {
    let { source_airport_id, destination_airport_id, travel_date, autoGenerateFlights = true } = req.body;

    if (!source_airport_id || !destination_airport_id || !travel_date) {
      res.status(400).json({
        success: false,
        message: 'source_airport_id, destination_airport_id, and travel_date are required',
      });
      return;
    }

    // Support airport IATA codes in payload as well as ObjectIds
    let srcAirport;
    if (mongoose.Types.ObjectId.isValid(source_airport_id)) {
      srcAirport = await Airport.findById(source_airport_id);
    } else {
      srcAirport = await Airport.findOne({ iata_code: String(source_airport_id).trim().toUpperCase() });
    }

    let destAirport;
    if (mongoose.Types.ObjectId.isValid(destination_airport_id)) {
      destAirport = await Airport.findById(destination_airport_id);
    } else {
      destAirport = await Airport.findOne({ iata_code: String(destination_airport_id).trim().toUpperCase() });
    }

    if (!srcAirport) {
      res.status(404).json({
        success: false,
        message: `Source airport '${source_airport_id}' does not exist in the database`,
      });
      return;
    }

    if (!destAirport) {
      res.status(404).json({
        success: false,
        message: `Destination airport '${destination_airport_id}' does not exist in the database`,
      });
      return;
    }

    // Rule: Source and destination cannot be the same airport
    if (srcAirport._id.toString() === destAirport._id.toString()) {
      res.status(400).json({
        success: false,
        message: 'Source and destination must be different airports.',
      });
      return;
    }

    // Normalize date YYYY-MM-DD
    const normalizedDate = String(travel_date).trim().substring(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) {
      res.status(400).json({
        success: false,
        message: 'Travel date must be in YYYY-MM-DD format',
      });
      return;
    }

    const search = await Search.create({
      source_airport_id: srcAirport._id,
      destination_airport_id: destAirport._id,
      travel_date: normalizedDate,
      search_timestamp: new Date(),
    });

    let generatedFlights: any[] = [];
    if (autoGenerateFlights) {
      const flightDocs = generateSampleFlightsForRoute(
        search._id as mongoose.Types.ObjectId,
        srcAirport.iata_code,
        destAirport.iata_code,
        normalizedDate
      );
      generatedFlights = await Flight.insertMany(flightDocs);
    }

    const populatedSearch = await Search.findById(search._id)
      .populate('source_airport_id')
      .populate('destination_airport_id');

    res.status(201).json({
      success: true,
      message: 'Flight search created successfully',
      data: {
        ...populatedSearch!.toObject(),
        flights: generatedFlights,
        flightCount: generatedFlights.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create search',
    });
  }
}

// DELETE /api/searches/:id
// CASCADING DELETE: Deletes search and all its associated flights
export async function deleteSearch(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid Search ID format',
      });
      return;
    }

    const search = await Search.findById(id);
    if (!search) {
      res.status(404).json({
        success: false,
        message: 'Search record not found',
      });
      return;
    }

    // Step 1: Delete all associated flights
    const flightsDeleteResult = await Flight.deleteMany({ search_id: id });

    // Step 2: Delete the search itself
    await Search.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Search and all associated flights deleted successfully.',
      deletedSearchId: id,
      deletedFlightsCount: flightsDeleteResult.deletedCount,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete search',
    });
  }
}
