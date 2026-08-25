import { Router } from 'express';
import {
  getFlights,
  getFlightById,
  createFlight,
  updateFlight,
  deleteFlight,
  searchFlights,
  getFlightsBySearchId,
} from '../controllers/flightController';

const router = Router();

// Specialized search endpoint
router.get('/search', searchFlights);

// Standard CRUD
router.get('/', getFlights);
router.get('/:id', getFlightById);
router.post('/', createFlight);
router.put('/:id', updateFlight);
router.delete('/:id', deleteFlight);

export default router;
