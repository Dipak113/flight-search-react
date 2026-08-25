import { Router } from 'express';
import {
  getSearches,
  getSearchById,
  createSearch,
  deleteSearch,
} from '../controllers/searchController';
import { getFlightsBySearchId } from '../controllers/flightController';

const router = Router();

router.get('/', getSearches);
router.get('/:id', getSearchById);
router.get('/:searchId/flights', getFlightsBySearchId);
router.post('/', createSearch);
router.delete('/:id', deleteSearch);

export default router;
