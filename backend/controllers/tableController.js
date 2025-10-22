const Table = require('../models/Table');
const crypto = require('crypto');

// @desc    Get all tables
// @route   GET /api/tables
// @access  Private
exports.getTables = async (req, res) => {
  try {
    const { status, location } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (location) {
      query.location = location;
    }

    const tables = await Table.find(query)
      .populate('assignedWaiter', 'name email')
      .sort({ tableNumber: 1 });

    res.status(200).json({
      success: true,
      count: tables.length,
      tables
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single table
// @route   GET /api/tables/:id
// @access  Public
exports.getTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
      .populate('assignedWaiter', 'name email');

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create table
// @route   POST /api/tables
// @access  Private/Admin
exports.createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, location, branch } = req.body;

    // Generate QR code string
    const qrCode = `TABLE-${tableNumber}-${crypto.randomBytes(8).toString('hex')}`;

    const table = await Table.create({
      tableNumber,
      capacity,
      location,
      branch,
      qrCode
    });

    res.status(201).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update table
// @route   PUT /api/tables/:id
// @access  Private/Admin
exports.updateTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('assignedWaiter', 'name email');

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete table
// @route   DELETE /api/tables/:id
// @access  Private/Admin
exports.deleteTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Table deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update table status
// @route   PATCH /api/tables/:id/status
// @access  Private
exports.updateTableStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('assignedWaiter', 'name email');

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign waiter to table
// @route   PATCH /api/tables/:id/assign
// @access  Private
exports.assignWaiter = async (req, res) => {
  try {
    const { waiterId } = req.body;

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { assignedWaiter: waiterId },
      { new: true }
    ).populate('assignedWaiter', 'name email');

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get table by QR code
// @route   GET /api/tables/qr/:qrCode
// @access  Public
exports.getTableByQR = async (req, res) => {
  try {
    const table = await Table.findOne({ qrCode: req.params.qrCode });

    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
