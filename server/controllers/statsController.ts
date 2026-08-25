import { Request, Response } from 'express';
import Airport from '../models/Airport';
import Search from '../models/Search';
import Flight from '../models/Flight';

// GET /api/stats
export async function getDashboardStats(req: Request, res: Response): Promise<void> {
  try {
    const [
      totalAirports,
      totalSearches,
      totalFlights,
      priceStats,
      cheapestFlight,
      airlineBreakdown,
      recentSearches,
      recentFlights,
      searchesByDateAgg,
    ] = await Promise.all([
      Airport.countDocuments(),
      Search.countDocuments(),
      Flight.countDocuments(),
      Flight.aggregate([
        {
          $group: {
            _id: null,
            avgPrice: { $avg: '$price' },
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' },
            avgDuration: { $avg: '$duration_minutes' },
          },
        },
      ]),
      Flight.findOne().sort({ price: 1 }).populate({
        path: 'search_id',
        populate: [{ path: 'source_airport_id' }, { path: 'destination_airport_id' }],
      }),
      Flight.aggregate([
        {
          $group: {
            _id: '$airline',
            count: { $sum: 1 },
            avgPrice: { $avg: '$price' },
            minPrice: { $min: '$price' },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Search.find()
        .populate('source_airport_id')
        .populate('destination_airport_id')
        .sort({ createdAt: -1 })
        .limit(5),
      Flight.find().sort({ createdAt: -1 }).limit(6),
      Search.aggregate([
        {
          $group: {
            _id: '$travel_date',
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 10 },
      ]),
    ]);

    const avgPrice = priceStats.length > 0 ? Math.round(priceStats[0].avgPrice || 0) : 0;
    const minPrice = priceStats.length > 0 ? priceStats[0].minPrice || 0 : 0;
    const maxPrice = priceStats.length > 0 ? priceStats[0].maxPrice || 0 : 0;
    const avgDuration = priceStats.length > 0 ? Math.round(priceStats[0].avgDuration || 0) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalAirports,
        totalSearches,
        totalFlights,
        avgPrice,
        minPrice,
        maxPrice,
        avgDuration,
        cheapestFlight,
        airlineBreakdown: airlineBreakdown.map((item) => ({
          airline: item._id,
          count: item.count,
          avgPrice: Math.round(item.avgPrice),
          minPrice: item.minPrice,
        })),
        recentSearches,
        recentFlights,
        searchesByDate: searchesByDateAgg.map((item) => ({
          date: item._id,
          searches: item.count,
        })),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch dashboard statistics',
    });
  }
}
