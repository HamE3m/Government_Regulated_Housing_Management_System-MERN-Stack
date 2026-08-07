import Expense from '../models/expense.js';
import Announcement from '../models/announcement.js';
import VerificationRequest from '../models/verificationRequest.js';
import MaintenanceTicket from '../models/maintenanceTicket.js';
import Complaint from '../models/complaint.js';
import LeaseDocument from '../models/leaseDocument.js';

// ==========================================
// 1. Rent & Expense Management
// ==========================================
export const addExpense = async (req, res) => {
  try {
    const { landlordId, buildingId, title, amount, category } = req.body;
    const newExpense = new Expense({ landlordId, buildingId, title, amount, category });
    await newExpense.save();
    res.status(201).json({ success: true, message: 'Expense added successfully', data: newExpense });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getExpensesByLandlord = async (req, res) => {
  try {
    const { landlordId } = req.params;
    const expenses = await Expense.find({ landlordId }).populate('buildingId', 'name address');
    res.status(200).json({ success: true, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ==========================================
// 2. Maintenance Tickets & Complaints
// ==========================================
export const getMaintenanceTickets = async (req, res) => {
  try {
    const { landlordId } = req.params;
    const tickets = await MaintenanceTicket.find({ landlordId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateTicketStatus = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status } = req.body;
    const updated = await MaintenanceTicket.findByIdAndUpdate(ticketId, { status }, { new: true });
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getComplaints = async (req, res) => {
  try {
    const { landlordId } = req.params;
    const complaints = await Complaint.find({ landlordId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ==========================================
// 3. Lease Documents & Tenant NID Management
// ==========================================
export const addLeaseDocument = async (req, res) => {
  try {
    const { landlordId, tenantName, docType, fileUrl } = req.body;
    const newDoc = new LeaseDocument({ landlordId, tenantName, docType, fileUrl });
    await newDoc.save();
    res.status(201).json({ success: true, message: 'Document saved successfully', data: newDoc });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getLeaseDocuments = async (req, res) => {
  try {
    const { landlordId } = req.params;
    const docs = await LeaseDocument.find({ landlordId }).sort({ uploadedAt: -1 });
    res.status(200).json({ success: true, data: docs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ==========================================
// 4. Announcements & Verifications
// ==========================================
export const createAnnouncement = async (req, res) => {
  try {
    const { landlordId, buildingId, title, content } = req.body;
    const newAnnouncement = new Announcement({ landlordId, buildingId, title, content });
    await newAnnouncement.save();
    res.status(201).json({ success: true, message: 'Announcement posted', data: newAnnouncement });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getAnnouncementsByLandlord = async (req, res) => {
  try {
    const { landlordId } = req.params;
    const announcements = await Announcement.find({ landlordId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: announcements });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const submitVerificationRequest = async (req, res) => {
  try {
    const { buildingId, landlordId, documents } = req.body;
    const newRequest = new VerificationRequest({ buildingId, landlordId, documents });
    await newRequest.save();
    res.status(201).json({ success: true, message: 'Verification request submitted', data: newRequest });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getVerificationStatus = async (req, res) => {
  try {
    const { buildingId } = req.params;
    const requests = await VerificationRequest.find({ buildingId }).sort({ submittedAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};