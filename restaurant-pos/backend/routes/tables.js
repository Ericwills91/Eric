const express = require('express');
const Table = require('../models/Table');
const { generateQRCode, generateTableSession } = require('../utils/qrGenerator');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/tables
// @desc    Get all tables
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, location, page = 1, limit = 50 } = req.query;
    
    const query = { isActive: true };
    if (status) query.status = status;
    if (location) query.location = location;

    const tables = await Table.find(query)
      .populate('assignedWaiter', 'firstName lastName username')
      .sort({ tableNumber: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Table.countDocuments(query);

    res.json({
      tables,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tables/:tableNumber
// @desc    Get table by number
// @access  Public
router.get('/:tableNumber', async (req, res) => {
  try {
    const table = await Table.findOne({ 
      tableNumber: req.params.tableNumber,
      isActive: true 
    }).populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    res.json({ table });
  } catch (error) {
    console.error('Get table error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tables
// @desc    Create new table
// @access  Private (Admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { tableNumber, capacity, location } = req.body;

    // Check if table number already exists
    const existingTable = await Table.findOne({ tableNumber });
    if (existingTable) {
      return res.status(400).json({ message: 'Table number already exists' });
    }

    // Generate QR code and session
    const sessionId = generateTableSession();
    const { qrCode } = await generateQRCode(tableNumber);

    const table = new Table({
      tableNumber,
      capacity,
      location,
      qrCode,
      currentSession: {
        sessionId,
        startTime: new Date(),
        customerCount: 0
      }
    });

    await table.save();

    res.status(201).json({
      message: 'Table created successfully',
      table
    });
  } catch (error) {
    console.error('Create table error:', error);
    res.status(500).json({ message: 'Server error during table creation' });
  }
});

// @route   PUT /api/tables/:id
// @desc    Update table
// @access  Private (Admin/Waiter)
router.put('/:id', auth, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const { capacity, location, status, assignedWaiter } = req.body;
    
    const updateData = {};
    if (capacity !== undefined) updateData.capacity = capacity;
    if (location !== undefined) updateData.location = location;
    if (status !== undefined) updateData.status = status;
    if (assignedWaiter !== undefined) updateData.assignedWaiter = assignedWaiter;

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-updated', { table });

    res.json({
      message: 'Table updated successfully',
      table
    });
  } catch (error) {
    console.error('Update table error:', error);
    res.status(500).json({ message: 'Server error during table update' });
  }
});

// @route   POST /api/tables/:tableNumber/session
// @desc    Start new table session
// @access  Public
router.post('/:tableNumber/session', async (req, res) => {
  try {
    const { customerCount = 1 } = req.body;
    const tableNumber = req.params.tableNumber;

    const table = await Table.findOne({ 
      tableNumber,
      isActive: true 
    });

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    if (table.status !== 'available') {
      return res.status(400).json({ 
        message: 'Table is not available',
        status: table.status 
      });
    }

    // Generate new session
    const sessionId = generateTableSession();
    
    table.currentSession = {
      sessionId,
      startTime: new Date(),
      customerCount
    };
    table.status = 'occupied';

    await table.save();

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-session-started', { 
      tableNumber,
      sessionId,
      customerCount 
    });

    res.json({
      message: 'Table session started successfully',
      sessionId,
      table: {
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        sessionId
      }
    });
  } catch (error) {
    console.error('Start session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tables/:tableNumber/session/end
// @desc    End table session
// @access  Private
router.put('/:tableNumber/session/end', auth, async (req, res) => {
  try {
    const tableNumber = req.params.tableNumber;

    const table = await Table.findOne({ 
      tableNumber,
      isActive: true 
    });

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Clear session and set to cleaning
    table.currentSession = {
      sessionId: null,
      startTime: null,
      customerCount: 0
    };
    table.status = 'cleaning';

    await table.save();

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-session-ended', { tableNumber });

    res.json({
      message: 'Table session ended successfully',
      table
    });
  } catch (error) {
    console.error('End session error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tables/:tableNumber/status
// @desc    Update table status
// @access  Private
router.put('/:tableNumber/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const tableNumber = req.params.tableNumber;

    const table = await Table.findOneAndUpdate(
      { tableNumber, isActive: true },
      { status },
      { new: true, runValidators: true }
    ).populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-status-updated', { 
      tableNumber,
      status,
      table 
    });

    res.json({
      message: 'Table status updated successfully',
      table
    });
  } catch (error) {
    console.error('Update table status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tables/:tableNumber/qr
// @desc    Get QR code for table
// @access  Private
router.get('/:tableNumber/qr', auth, async (req, res) => {
  try {
    const tableNumber = req.params.tableNumber;
    
    const table = await Table.findOne({ 
      tableNumber,
      isActive: true 
    });

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Generate new QR code if needed
    let qrCode = table.qrCode;
    if (!qrCode) {
      const qrData = await generateQRCode(tableNumber);
      qrCode = qrData.qrCode;
      table.qrCode = qrCode;
      await table.save();
    }

    res.json({
      qrCode,
      tableNumber,
      url: table.generateQRCode()
    });
  } catch (error) {
    console.error('Get QR code error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tables/stats/overview
// @desc    Get table statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalTables = await Table.countDocuments({ isActive: true });
    const availableTables = await Table.countDocuments({ 
      status: 'available', 
      isActive: true 
    });
    const occupiedTables = await Table.countDocuments({ 
      status: 'occupied', 
      isActive: true 
    });
    const reservedTables = await Table.countDocuments({ 
      status: 'reserved', 
      isActive: true 
    });
    const cleaningTables = await Table.countDocuments({ 
      status: 'cleaning', 
      isActive: true 
    });

    const occupancyRate = totalTables > 0 ? 
      ((occupiedTables + reservedTables) / totalTables * 100).toFixed(1) : 0;

    res.json({
      totalTables,
      availableTables,
      occupiedTables,
      reservedTables,
      cleaningTables,
      occupancyRate: parseFloat(occupancyRate)
    });
  } catch (error) {
    console.error('Get table stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tables/:id
// @desc    Delete table (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    console.error('Delete table error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;