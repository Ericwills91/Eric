const Table = require('../models/Table');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

// @desc    Get all tables
// @route   GET /api/tables
// @access  Private
const getTables = async (req, res) => {
  try {
    const { status, waiter } = req.query;

    let query = { isActive: true };

    if (status) {
      query.status = status;
    }

    if (waiter) {
      query.assignedWaiter = waiter;
    }

    const tables = await Table.find(query)
      .populate('assignedWaiter', 'firstName lastName username')
      .sort({ tableNumber: 1 });

    res.json(tables);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching tables', 
      error: error.message 
    });
  }
};

// @desc    Get single table
// @route   GET /api/tables/:id
// @access  Public (for QR code access)
const getTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
      .populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    res.json(table);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching table', 
      error: error.message 
    });
  }
};

// @desc    Get table by QR code
// @route   GET /api/tables/qr/:qrCode
// @access  Public
const getTableByQR = async (req, res) => {
  try {
    const table = await Table.findOne({ qrCode: req.params.qrCode })
      .populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Invalid QR code' });
    }

    // Generate new session if table is available
    if (table.status === 'available') {
      table.currentSession = {
        sessionId: uuidv4(),
        startTime: new Date(),
        customerCount: 1
      };
      table.status = 'occupied';
      await table.save();
    }

    res.json(table);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching table by QR code', 
      error: error.message 
    });
  }
};

// @desc    Create table
// @route   POST /api/tables
// @access  Private (Admin)
const createTable = async (req, res) => {
  try {
    const table = await Table.create(req.body);
    
    // Generate QR code
    const qrCodeData = await QRCode.toDataURL(
      `${process.env.FRONTEND_URL}/table/${table.qrCode}`
    );

    res.status(201).json({
      ...table.toObject(),
      qrCodeImage: qrCodeData
    });
  } catch (error) {
    res.status(400).json({ 
      message: 'Error creating table', 
      error: error.message 
    });
  }
};

// @desc    Update table
// @route   PUT /api/tables/:id
// @access  Private (Admin/Waiter)
const updateTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-update', table);

    res.json(table);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error updating table', 
      error: error.message 
    });
  }
};

// @desc    Update table status
// @route   PATCH /api/tables/:id/status
// @access  Private (Waiter/Admin)
const updateTableStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const table = await Table.findById(req.params.id);

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    const oldStatus = table.status;
    table.status = status;

    // Clear session if table becomes available
    if (status === 'available') {
      table.currentSession = {};
    }

    await table.save();

    // Populate for response
    await table.populate('assignedWaiter', 'firstName lastName');

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-status-update', { 
      table, 
      oldStatus, 
      newStatus: status 
    });

    res.json(table);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error updating table status', 
      error: error.message 
    });
  }
};

// @desc    Assign waiter to table
// @route   PATCH /api/tables/:id/assign-waiter
// @access  Private (Admin/Waiter)
const assignWaiter = async (req, res) => {
  try {
    const { waiterId } = req.body;
    const table = await Table.findById(req.params.id);

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    table.assignedWaiter = waiterId;
    await table.save();

    await table.populate('assignedWaiter', 'firstName lastName username');

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('table-waiter-assigned', table);

    res.json(table);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error assigning waiter', 
      error: error.message 
    });
  }
};

// @desc    Generate QR code for table
// @route   GET /api/tables/:id/qr-code
// @access  Private (Admin/Waiter)
const generateQRCode = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    const qrCodeData = await QRCode.toDataURL(
      `${process.env.FRONTEND_URL}/table/${table.qrCode}`
    );

    res.json({
      qrCode: table.qrCode,
      qrCodeImage: qrCodeData,
      url: `${process.env.FRONTEND_URL}/table/${table.qrCode}`
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating QR code', 
      error: error.message 
    });
  }
};

// @desc    Delete table
// @route   DELETE /api/tables/:id
// @access  Private (Admin)
const deleteTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    if (table.status === 'occupied') {
      return res.status(400).json({ 
        message: 'Cannot delete occupied table' 
      });
    }

    await table.deleteOne();

    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error deleting table', 
      error: error.message 
    });
  }
};

// @desc    Request assistance
// @route   POST /api/tables/:id/assistance
// @access  Public (for customer tablets)
const requestAssistance = async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    const table = await Table.findById(req.params.id)
      .populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Emit real-time assistance request
    const io = req.app.get('io');
    io.to('waiters').emit('assistance-request', {
      table,
      message: message || 'Customer needs assistance',
      sessionId,
      timestamp: new Date()
    });

    res.json({ message: 'Assistance request sent successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error requesting assistance', 
      error: error.message 
    });
  }
};

// @desc    Request bill
// @route   POST /api/tables/:id/bill
// @access  Public (for customer tablets)
const requestBill = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const table = await Table.findById(req.params.id)
      .populate('assignedWaiter', 'firstName lastName');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Emit real-time bill request
    const io = req.app.get('io');
    io.to('waiters').emit('bill-request', {
      table,
      sessionId,
      timestamp: new Date()
    });

    res.json({ message: 'Bill request sent successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error requesting bill', 
      error: error.message 
    });
  }
};

module.exports = {
  getTables,
  getTable,
  getTableByQR,
  createTable,
  updateTable,
  updateTableStatus,
  assignWaiter,
  generateQRCode,
  deleteTable,
  requestAssistance,
  requestBill
};