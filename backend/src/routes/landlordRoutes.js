import express from 'express';
import {
  addExpense,
  getExpensesByLandlord,
  getMaintenanceTickets,
  updateTicketStatus,
  getComplaints,
  addLeaseDocument,
  getLeaseDocuments,
  createAnnouncement,
  getAnnouncementsByLandlord,
  submitVerificationRequest,
  getVerificationStatus
} from '../controllers/landlordController.js';

const router = express.Router();

// Expense Routes
router.post('/expenses', addExpense);
router.get('/expenses/:landlordId', getExpensesByLandlord);

// Maintenance & Complaints Routes
router.get('/maintenance/:landlordId', getMaintenanceTickets);
router.patch('/maintenance/:ticketId', updateTicketStatus);
router.get('/complaints/:landlordId', getComplaints);

// Lease Document Routes
router.post('/lease-docs', addLeaseDocument);
router.get('/lease-docs/:landlordId', getLeaseDocuments);

// Announcement Routes
router.post('/announcements', createAnnouncement);
router.get('/announcements/:landlordId', getAnnouncementsByLandlord);

// Building Verification Routes
router.post('/verify-building', submitVerificationRequest);
router.get('/verify-building/:buildingId', getVerificationStatus);

export default router;