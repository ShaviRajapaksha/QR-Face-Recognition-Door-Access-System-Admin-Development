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
  const { name, address, package } = req.body;
  if (!name || !address || !package) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  let expiredDate;
  const today = new Date();

  if (package === '7days') {
    expiredDate = new Date(today);
    expiredDate.setDate(today.getDate() + 8);
  } else if (package === '30daysLimited' || package === '30daysLimitedTrial') {
    expiredDate = new Date(today);
    expiredDate.setDate(today.getDate() + 31);
  } else {
    return res.status(400).json({ error: 'Invalid package type' });
  }
  try {
    const company = new Company({ name, address, package, expiredDate });
    await company.save();
    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const createAdminUser = async (req, res) => {
  const { firstName, lastName, email, password, companyId } = req.body;
  try {
    const company = await Company.findById(companyId);
    
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // If the company's package is '30daysLimited', check the number of admins
    if (company.package === '7days') {
      const adminCount = await AdminUser.countDocuments({ company: companyId });

      if (adminCount >= 3) {
        return res.status(400).json({ error: 'Cannot create more than 3 admins for a 30daysLimited package' });
      }
    }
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

    // Add the admin user to the company's admins array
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
    console.log('Fetching recent access doors'); // Log the action

    // Find the recent access records for the admin's company and populate user details
    const recentAccess = await History.find({ company: req.params.adminId })
      .sort({ entryTime: -1 })
      .limit(50)
      .populate('user', 'firstName lastName'); // Populate user with first name and last name

    if (!recentAccess) {
      return res.status(404).json({ error: 'No recent access records found' });
    }

    console.log('Fetched recent access doors:', recentAccess); // Log the fetched records
    res.status(200).json(recentAccess);
  } catch (error) {
    console.log(error);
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

const updateExpirationDate = async (req, res) => {
  const { companyId } = req.params; // Get the company ID from the request parameters
  const today = new Date();

  try {
    // Find the company by ID
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    let newExpiredDate;

    // Check if today is greater than the expired date
    if (today > company.expiredDate) {
      // If the current date is past the expiration date
      if (company.package === '7days') {
        newExpiredDate = new Date(today);
        newExpiredDate.setDate(today.getDate() + 8); // Set to today + 8 days
      } else if (company.package === '30daysLimited' || company.package === '30daysUnlimited') {
        newExpiredDate = new Date(today);
        newExpiredDate.setDate(today.getDate() + 31); // Set to today + 31 days
      }
    } else {
      // If today is less than or equal to the expired date
      if (company.package === '7days') {
        newExpiredDate = new Date(company.expiredDate); // Use the existing expired date
        newExpiredDate.setDate(newExpiredDate.getDate() + 8); // Set to existing expired date + 8 days
      } else if (company.package === '30daysLimited' || company.package === '30daysUnlimited') {
        newExpiredDate = new Date(company.expiredDate); // Use the existing expired date
        newExpiredDate.setDate(newExpiredDate.getDate() + 31); // Set to existing expired date + 31 days
      }
    }

    // Update the company's expired date
    company.expiredDate = newExpiredDate;
    await company.save();

    res.status(200).json({ message: 'Expiration date updated successfully', expiredDate: newExpiredDate });
  } catch (error) {
    console.error('Error updating expiration date:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createCompany, createAdminUser,getDoorsByAdmin, getUsersByAdmin,getDoorsHistoryByAdmin, updateExpirationDate };