const express = require('express');
const User = require('../models/User');
const WeddingProfile = require('../models/WeddingProfile');
const Vendor = require('../models/Vendor');
const Ritual = require('../models/Ritual');
const Destination = require('../models/Destination');
const Guest = require('../models/Guest');
const Budget = require('../models/Budget');
const Enquiry = require('../models/Enquiry');
const Consultation = require('../models/Consultation');
const { auth } = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Apply auth + admin middleware to all admin routes
router.use(auth, admin);

// @route   GET /api/admin/stats
// @desc    Get comprehensive system dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalWeddings,
      totalVendors,
      totalRituals,
      totalDestinations,
      totalGuests,
      totalEnquiries,
      totalConsultations
    ] = await Promise.all([
      User.countDocuments(),
      WeddingProfile.countDocuments(),
      Vendor.countDocuments(),
      Ritual.countDocuments(),
      Destination.countDocuments(),
      Guest.countDocuments(),
      Enquiry.countDocuments(),
      Consultation.countDocuments()
    ]);

    const budgets = await Budget.find();
    const totalBudgetSum = budgets.reduce((acc, b) => acc + (b.totalBudget || 0), 0);

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalWeddings,
        totalVendors,
        totalRituals,
        totalDestinations,
        totalGuests,
        totalEnquiries,
        totalConsultations,
        totalBudgetTracked: totalBudgetSum,
        serverTime: new Date().toISOString(),
        status: 'Optimal'
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving admin stats.', error: err.message });
  }
});

// @route   GET /api/admin/users
// @desc    List all registered users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find();
    const sanitized = users.map(u => ({
      id: u._id || u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      createdAt: u.createdAt
    }));
    return res.json({ success: true, count: sanitized.length, users: sanitized });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching users.', error: err.message });
  }
});

// @route   PUT /api/admin/users/:id/role
// @desc    Update user role (user/admin)
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be user or admin.' });
    }

    const updated = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, message: `Role updated to ${role}.`, user: { id: updated._id, email: updated.email, role: updated.role } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating user role.', error: err.message });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const removed = await User.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting user.', error: err.message });
  }
});

module.exports = router;
