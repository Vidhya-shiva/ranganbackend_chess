import Tournament from '../models/Tournament.js';
import { razorpayInstance, validateWebhookSignature } from '../config/razorpay.js';
import crypto from 'crypto';

// Normalize field value based on field type
const normalizeFieldValue = (value, fieldType) => {
  if (!value) return '';
  
  const strValue = String(value);
  
  switch (fieldType) {
    case 'email':
      return strValue.toLowerCase().trim().replace(/\s+/g, '');
    
    case 'phone':
      return strValue.replace(/[\s\-\(\)\+]/g, '');
    
    case 'date':
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
      return strValue;
    
    case 'text':
    default:
      return strValue.toLowerCase().trim().replace(/\s+/g, ' ');
  }
};

// Check duplicate using tournament's dynamic fields
const isDuplicate = (existingRegistrations, newFormData, registrationFormFields) => {
  const validRegistrations = existingRegistrations.filter(
    reg => reg.paymentInfo?.status === 'completed'
  );

  for (let i = 0; i < validRegistrations.length; i++) {
    const existing = validRegistrations[i];
    
    const existingNormalized = {};
    const newNormalized = {};
    
    registrationFormFields.forEach(field => {
      const fieldName = field.fieldName;
      const fieldType = field.fieldType;
      
      if (fieldType === 'file') return;
      
      existingNormalized[fieldName] = normalizeFieldValue(existing.formData[fieldName], fieldType);
      newNormalized[fieldName] = normalizeFieldValue(newFormData[fieldName], fieldType);
    });
    
    let allFieldsMatch = true;
    
    registrationFormFields.forEach(field => {
      const fieldName = field.fieldName;
      
      if (field.fieldType === 'file') return;
      
      const match = existingNormalized[fieldName] === newNormalized[fieldName];
      
      if (!match) {
        allFieldsMatch = false;
      }
    });
    
    if (allFieldsMatch) {
      return true;
    }
  }
  
  return false;
};

// Validate Academy times
const validateAcademyTimes = (academyTimes) => {
  if (!academyTimes) return false;
  return ['beginner', 'intermediate', 'advanced'].some(level => 
    academyTimes[level]?.enabled && academyTimes[level]?.time?.startTime
  );
};

// Get all tournaments
export const getTournaments = async (req, res) => {
  try {
    const { category, status, showAll } = req.query;
    let query = {};
    if (category && category !== 'all') query.category = category;
    if (status && status !== 'all') query.status = status;
    else if (!showAll) query.status = 'upcoming';

    const tournaments = await Tournament.find(query).select('-registrations').sort({ date: 1 });
    res.status(200).json({ success: true, count: tournaments.length, data: tournaments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch tournaments', error: error.message });
  }
};

// Get single tournament
export const getTournamentById = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id).select('-registrations');
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });
    res.status(200).json({ success: true, data: tournament });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch tournament' });
  }
};

// Create tournament
export const createTournament = async (req, res) => {
  try {
    const { 
      name, date, time, location, description, category, registrationDeadline, 
      maxParticipants, entryFee, prizes, registrationFormFields, academyTimes,
      paymentQRCode // ✅ NEW: QR Code data
    } = req.body;

    if (!name || !date || !location || !description || !category || !registrationDeadline || !maxParticipants || !entryFee || !prizes) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (category === 'Academy') {
      if (!validateAcademyTimes(academyTimes)) {
        return res.status(400).json({ success: false, message: 'Please enable and set time for at least one academy level' });
      }
    } else if (!time?.startTime || !time?.endTime) {
      return res.status(400).json({ success: false, message: 'Please provide start time and end time' });
    }

    if (registrationFormFields?.some(f => f.fieldType === 'select' && (!f.options || !f.options.length))) {
      return res.status(400).json({ success: false, message: 'Select fields must have options' });
    }

    const entryFeeAmount = entryFee.toLowerCase() === 'free' ? 0 : parseInt(entryFee.replace(/[^0-9]/g, '')) || 0;

    const tournamentData = {
      name, date, time, location, description, category, registrationDeadline, maxParticipants, 
      entryFee, entryFeeAmount, prizes, registrationFormFields: registrationFormFields || [],
      academyTimes: category === 'Academy' ? academyTimes : undefined,
      currentParticipants: 0, registrations: []
    };

    // ✅ NEW: Add QR code if provided
    if (paymentQRCode && paymentQRCode.url) {
      tournamentData.paymentQRCode = paymentQRCode;
    }

    const tournament = await Tournament.create(tournamentData);

    res.status(201).json({ success: true, message: 'Tournament created successfully', data: tournament });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create tournament', error: error.message });
  }
};

// Update tournament
export const updateTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });

    const newCategory = req.body.category || tournament.category;
    if (newCategory === 'Academy') {
      if (!validateAcademyTimes(req.body.academyTimes || tournament.academyTimes)) {
        return res.status(400).json({ success: false, message: 'Please enable at least one academy level' });
      }
    } else {
      const newTime = req.body.time || tournament.time;
      if (!newTime?.startTime || !newTime?.endTime) {
        return res.status(400).json({ success: false, message: 'Please provide start and end time' });
      }
    }

    ['name', 'date', 'location', 'description', 'category', 'registrationDeadline', 'maxParticipants', 'entryFee', 'prizes', 'status']
      .forEach(f => { if (req.body[f] !== undefined) tournament[f] = req.body[f]; });

    if (req.body.time) tournament.time = { ...tournament.time, ...req.body.time };
    if (req.body.academyTimes) tournament.academyTimes = req.body.academyTimes;
    if (req.body.registrationFormFields) tournament.registrationFormFields = req.body.registrationFormFields;
    if (req.body.entryFee) tournament.entryFeeAmount = req.body.entryFee.toLowerCase() === 'free' ? 0 : parseInt(req.body.entryFee.replace(/[^0-9]/g, '')) || 0;

    // ✅ NEW: Update QR code
    if (req.body.paymentQRCode !== undefined) {
      tournament.paymentQRCode = req.body.paymentQRCode;
    }

    await tournament.save();
    res.status(200).json({ success: true, message: 'Tournament updated successfully', data: tournament });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update tournament', error: error.message });
  }
};

// Delete tournament
export const deleteTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });
    await tournament.deleteOne();
    res.status(200).json({ success: true, message: 'Tournament deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete tournament', error: error.message });
  }
};

// Create payment order
export const createPaymentOrder = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });
    if (new Date() > tournament.registrationDeadline) return res.status(400).json({ success: false, message: 'Registration deadline has passed' });
    if (tournament.isFull()) return res.status(400).json({ success: false, message: 'Tournament is full' });
    if (tournament.entryFeeAmount === 0) return res.status(400).json({ success: false, message: 'Free entry - no payment required' });

    const order = await razorpayInstance.orders.create({
      amount: tournament.entryFeeAmount * 100,
      currency: 'INR',
      receipt: `T_${Date.now()}_${tournament._id.toString().slice(-8)}`,
      notes: { tournamentId: tournament._id.toString(), tournamentName: tournament.name, category: tournament.category }
    });

    res.status(200).json({
      success: true,
      data: { orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID, tournamentName: tournament.name }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create payment order', error: error.message });
  }
};

// Check for duplicate
export const checkDuplicate = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });

    const { formData } = req.body;
    
    const duplicate = isDuplicate(tournament.registrations, formData, tournament.registrationFormFields);
    
    if (duplicate) {
      return res.status(400).json({
        success: false,
        isDuplicate: true,
        message: 'You have already registered for this tournament with these exact details.'
      });
    }
    
    res.status(200).json({
      success: true,
      isDuplicate: false,
      message: 'No duplicate found'
    });
  } catch (error) {
    console.error('Error checking for duplicates:', error);
    res.status(500).json({ success: false, message: 'Failed to check for duplicates', error: error.message });
  }
};

// Register for tournament
export const registerForTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });
    if (new Date() > tournament.registrationDeadline) return res.status(400).json({ success: false, message: 'Registration deadline has passed' });
    if (tournament.isFull()) return res.status(400).json({ success: false, message: 'Tournament is full' });

    const { formData, fileData, paymentDetails } = req.body;

    // Check for duplicate
    if (isDuplicate(tournament.registrations, formData, tournament.registrationFormFields)) {
      return res.status(400).json({ 
        success: false, 
        message: 'You have already registered for this tournament with these exact details.'
      });
    }

    // Validate required fields
    for (const field of tournament.registrationFormFields) {
      if (field.isRequired && !formData[field.fieldName] && !fileData?.[field.fieldName]) {
        return res.status(400).json({ success: false, message: `Please fill in: ${field.fieldLabel}` });
      }
    }

    // Validate academy timings
    if (tournament.category === 'Academy' && tournament.academyTimes) {
      const selected = formData.academyTimings;
      if (!selected?.length) return res.status(400).json({ success: false, message: 'Please select at least one session time' });
      
      const enabled = tournament.getEnabledAcademyLevels();
      if (selected.some(t => !enabled.includes(t))) {
        return res.status(400).json({ success: false, message: 'One or more selected times are not available' });
      }
    }

    // Handle payment
    let paymentInfo = { status: 'pending', amount: tournament.entryFeeAmount };
    
    if (tournament.entryFeeAmount > 0) {
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = paymentDetails;
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({ success: false, message: 'Payment details are required' });
      }

      const generated = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');
      if (generated !== razorpaySignature) return res.status(400).json({ success: false, message: 'Invalid payment signature' });

      paymentInfo = { razorpayOrderId, razorpayPaymentId, razorpaySignature, amount: tournament.entryFeeAmount, currency: 'INR', status: 'completed', paidAt: new Date() };
    } else {
      paymentInfo = { ...paymentInfo, status: 'completed', paidAt: new Date() };
    }

    // Create registration
    const registration = {
      formData: formData || {},
      fileData: fileData || {},
      paymentInfo,
      registeredAt: new Date()
    };

    tournament.registrations.push(registration);
    await tournament.updateParticipantCount();
    
    res.status(200).json({
      success: true,
      message: 'Registration successful!',
      data: { 
        tournamentId: tournament._id, 
        tournamentName: tournament.name, 
        registrationId: registration._id 
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Failed to register for tournament', error: error.message });
  }
};

// Webhook handler
export const handleRazorpayWebhook = async (req, res) => {
  try {
    const sig = req.headers['x-razorpay-signature'];
    if (!process.env.RAZORPAY_WEBHOOK_SECRET) return res.status(200).json({ success: true, message: 'Webhook secret not configured' });
    if (!validateWebhookSignature(req.body, sig)) return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};

// Get registrations
export const getTournamentRegistrations = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ success: false, message: 'Tournament not found' });

    const formatted = tournament.registrations.map((reg, i) => ({
      _id: reg._id,
      serialNo: i + 1,
      formData: reg.formData instanceof Map ? Object.fromEntries(reg.formData) : reg.formData,
      fileData: reg.fileData instanceof Map ? Object.fromEntries(reg.fileData) : reg.fileData,
      paymentInfo: reg.paymentInfo,
      registeredAt: reg.registeredAt
    }));

    res.status(200).json({
      success: true,
      count: tournament.registrations.length,
      data: {
        tournamentId: tournament._id,
        tournamentName: tournament.name,
        tournamentDate: tournament.date,
        tournamentCategory: tournament.category,
        registrationFormFields: tournament.registrationFormFields,
        registrations: formatted
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch registrations', error: error.message });
  }
};