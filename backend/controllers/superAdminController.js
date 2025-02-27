const AdminUser = require('../models/AdminUser');
const Company = require('../models/Company');
const Door = require('../models/Door');
const History = require('../models/History');
const User = require('../models/User');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  },
  tls: {
    rejectUnauthorized: false
  }
});

const sendRegistrationEmail = async (email, password) => {
  try {
    const pdfPath = path.join(__dirname, '../resources/Admin-Guide-SecurePassAI.pdf');
    const pdfAttachment = fs.readFileSync(pdfPath);

    const mailOptions = {
      from: `SLT mobitel <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Registration Successful',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #2563eb;">Welcome to Our System</h2>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px;">
            <p>Your account has been successfully created!</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p style="color: #ef4444;">Please keep your credentials secure and do not share them with anyone.</p>
          </div>
          <p style="margin-top: 20px;">Find attached our welcome documentation.</p>
        </div>
      `,
      attachments: [{
        filename: 'Admin-Guide-SecurePassAI.pdf',
        content: pdfAttachment
      }]
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending registration email:', error);
    throw error;
  }
};

const createCompany = async (req, res) => {
  const { name, address } = req.body;
  try {
    const company = new Company({ name, address });
    await company.save();
    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const createAdminUser = async (req, res) => {
  const { firstName, lastName, email, password, companyId } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = new AdminUser({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: 'Admin',
      company: companyId,
    });
    await adminUser.save();

    // Add the admin user to the company
    const company = await Company.findById(companyId);
    company.admins.push(adminUser._id);
    await company.save();

    res.status(201).json(adminUser);
    
    // ✅ Send email asynchronously using setImmediate()
    setImmediate(async () => {
      try {
        await sendRegistrationEmail(email, password);
        console.log("Email sent successfully to:", email);
      } catch (emailError) {
        console.error("Email sending failed:", emailError);
      }
    });

  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getDoorsByAdmin = async (req, res) => {
  try {
    const doors = await Door.find({ admin: req.params.adminId });
    res.status(200).json(doors);
  } catch (error) {
    console.error('Error fetching doors:', error);
    res.status(500).json({ error: 'Error fetching doors' });
  }
};

const getDoorsHistoryByAdmin = async (req, res) => {
  try {
    console.log('Fetching recent access doors for admin:', req.params.adminId);

    // Find any door associated with the given admin to get the company ID
    const door = await Door.findOne({ admin: req.params.adminId }).select('company');

    if (!door) {
      return res.status(404).json({ error: 'No doors found for this admin' });
    }

    const companyId = door.company;
    console.log('Company ID found:', companyId);

    // Find recent access records based on the company ID
    const recentAccess = await History.find({ company: companyId })
      .sort({ entryTime: -1 })
      .limit(50)
      .populate('user', 'firstName lastName'); // Populate user details

    if (!recentAccess.length) {
      return res.status(404).json({ error: 'No recent access records found' });
    }

    console.log('Fetched recent access doors:', recentAccess);
    res.status(200).json(recentAccess);
  } catch (error) {
    console.error('Error fetching recent access doors:', error);
    res.status(500).json({ error: 'Error fetching recent access doors' });
  }
};

const getUsersByAdmin = async (req, res) => {
  try {
    const users = await User.find({ admin: req.params.adminId });
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Error fetching users' });
  }
};
module.exports = { createCompany, createAdminUser,getDoorsByAdmin, getUsersByAdmin,getDoorsHistoryByAdmin };