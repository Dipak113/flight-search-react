import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Airport from '../models/Airport';
import Search from '../models/Search';

// GET /api/airports
export async function getAirports(req: Request, res: Response): Promise<void> {
  try {
    const { q, sortBy = 'iata_code', order = 'asc' } = req.query;
    const filter: any = {};

    if (q && typeof q === 'string' && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { iata_code: regex },
        { city: regex },
        { name: regex },
        { country: regex },
      ];
    }

    const sortOrder = order === 'desc' ? -1 : 1;
    const airports = await Airport.find(filter).sort({ [String(sortBy)]: sortOrder });

    res.status(200).json({
      success: true,
      count: airports.length,
      data: airports,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch airports',
    });
  }
}

// GET /api/airports/:id
export async function getAirportById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    let airport;

    if (mongoose.Types.ObjectId.isValid(id)) {
      airport = await Airport.findById(id);
    } else {
      // Allow lookup by IATA code directly
      airport = await Airport.findOne({ iata_code: id.toUpperCase() });
    }

    if (!airport) {
      res.status(404).json({
        success: false,
        message: `Airport with ID or code '${id}' not found`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: airport,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch airport',
    });
  }
}

// POST /api/airports
export async function createAirport(req: Request, res: Response): Promise<void> {
  try {
    let { iata_code, name, city, country } = req.body;

    if (!iata_code) {
      res.status(400).json({
        success: false,
        message: 'IATA code is required',
      });
      return;
    }

    iata_code = iata_code.trim().toUpperCase();

    if (!/^[A-Z]{3}$/.test(iata_code)) {
      res.status(400).json({
        success: false,
        message: 'IATA code must be exactly 3 uppercase letters (e.g. DEL, BOM, MAA)',
      });
      return;
    }

    // Check duplicate
    const existing = await Airport.findOne({ iata_code });
    if (existing) {
      res.status(409).json({
        success: false,
        message: `Airport with IATA code '${iata_code}' already exists`,
      });
      return;
    }

    const airport = await Airport.create({
      iata_code,
      name: name?.trim() || '',
      city: city?.trim() || '',
      country: country?.trim() || 'India',
    });

    res.status(201).json({
      success: true,
      message: `Airport ${airport.iata_code} created successfully`,
      data: airport,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create airport',
    });
  }
}

// PUT /api/airports/:id
export async function updateAirport(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    let { iata_code, name, city, country } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid Airport ID format',
      });
      return;
    }

    const airport = await Airport.findById(id);
    if (!airport) {
      res.status(404).json({
        success: false,
        message: 'Airport not found',
      });
      return;
    }

    if (iata_code) {
      iata_code = iata_code.trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(iata_code)) {
        res.status(400).json({
          success: false,
          message: 'IATA code must be exactly 3 uppercase letters',
        });
        return;
      }

      const duplicate = await Airport.findOne({ iata_code, _id: { $ne: id } });
      if (duplicate) {
        res.status(409).json({
          success: false,
          message: `Airport with IATA code '${iata_code}' already exists`,
        });
        return;
      }
      airport.iata_code = iata_code;
    }

    if (name !== undefined) airport.name = name.trim();
    if (city !== undefined) airport.city = city.trim();
    if (country !== undefined) airport.country = country.trim();

    await airport.save();

    res.status(200).json({
      success: true,
      message: 'Airport updated successfully',
      data: airport,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update airport',
    });
  }
}

// DELETE /api/airports/:id
export async function deleteAirport(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid Airport ID format',
      });
      return;
    }

    const airport = await Airport.findById(id);
    if (!airport) {
      res.status(404).json({
        success: false,
        message: 'Airport not found',
      });
      return;
    }

    // Check if any searches reference this airport
    const activeSearches = await Search.countDocuments({
      $or: [{ source_airport_id: id }, { destination_airport_id: id }],
    });

    if (activeSearches > 0) {
      res.status(400).json({
        success: false,
        message: `Cannot delete airport '${airport.iata_code}' because it is referenced in ${activeSearches} active search record(s). Delete those searches first.`,
      });
      return;
    }

    await Airport.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: `Airport ${airport.iata_code} deleted successfully`,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete airport',
    });
  }
}
