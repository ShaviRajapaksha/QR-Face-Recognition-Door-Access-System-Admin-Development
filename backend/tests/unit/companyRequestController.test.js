const {
  createCompanyRequest,
  getCompanyRequests,
  toggleCompanyRequestStatus
} = require('../../controllers/companyRequestController');
const CompanyRequest = require('../../models/CompanyRequest');
const Company = require('../../models/Company');
const AdminUser = require('../../models/AdminUser');

jest.mock('../../models/CompanyRequest');
jest.mock('../../models/Company');
jest.mock('../../models/AdminUser');
jest.mock('../../controllers/EmailController', () => ({
  sendRegistrationEmail: jest.fn()
}));

describe('Company Request Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {
        name: 'Test Company',
        address: 'Test Address',
        admins: [{
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@test.com'
        }],
        packageType: '30daysLimited'
      }
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('createCompanyRequest', () => {
    it('should create company request successfully', async () => {
      const mockData = {
        _id: 'requestId',
        name: 'Test Company',
        address: 'Test Address',
        admins: [{
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@test.com'
        }],
        packageType: '30daysLimited'
      };

      const mockCompanyRequest = {
        ...mockData,
        toObject: () => mockData,
        save: jest.fn().mockResolvedValue({
          ...mockData,
          toObject: () => mockData
        })
      };

      CompanyRequest.mockImplementation(() => mockCompanyRequest);

      await createCompanyRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Company created successfully',
        companyRequest: mockData
      });
    });
  });

  describe('toggleCompanyRequestStatus', () => {
    it('should approve company request and create company with admins', async () => {
      const mockRequest = {
        _id: 'requestId',
        name: 'Test Company',
        address: 'Test Address',
        admins: [{
          _id: 'adminId',
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@test.com'
        }],
        packageType: '30daysLimited',
        status: 'Pending',
        save: jest.fn().mockResolvedValue({ status: 'Approved' })
      };

      req.params = { id: 'requestId' };
      req.body = { 
        status: 'Approve',
        selectedAdmins: ['adminId']
      };

      CompanyRequest.findById = jest.fn().mockResolvedValue(mockRequest);
      
      const mockCompany = {
        _id: 'companyId',
        name: 'Test Company',
        admins: [],
        save: jest.fn().mockResolvedValue({ _id: 'companyId' })
      };
      
      Company.mockImplementation(() => ({
        ...mockCompany,
        save: jest.fn().mockResolvedValue(mockCompany)
      }));

      AdminUser.mockImplementation(() => ({
        _id: 'adminId',
        save: jest.fn().mockResolvedValue({ _id: 'adminId' })
      }));

      await toggleCompanyRequestStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(mockRequest.save).toHaveBeenCalled();
    });

    it('should handle errors properly', async () => {
      req.params = { id: 'requestId' }; // Add missing params
      req.body = { status: 'Approve' };
      
      CompanyRequest.findById = jest.fn().mockRejectedValue(new Error('Database error'));

      await toggleCompanyRequestStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ 
        message: 'Error processing company request'
      });
    });
  });
});
