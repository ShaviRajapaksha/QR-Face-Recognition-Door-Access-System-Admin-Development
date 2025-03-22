// companyController.test.js
const Company = require('../../models/Company');
const {
  getCompanies,
  getCompaniesWithAdmins,
  getCompanyById,
  updateCompany,
  deleteCompany,
  checkCompanyNameAndAddressUnique,
  addLocation,
  deleteLocation,
  toggleCompanyStatus,
} = require('../../controllers/companyController');

// Create a helper to simulate Express req and res objects
const mockResponse = () => {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn();
  return res;
};

jest.mock('../../models/Company');

describe('Company Controller', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getCompanies', () => {
    it('should return companies on success', async () => {
      const companies = [{ name: 'Test Co' }];
      Company.find.mockResolvedValue(companies);
      const req = {};
      const res = mockResponse();

      await getCompanies(req, res);

      expect(Company.find).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(companies);
    });

    it('should return 500 when an error occurs', async () => {
      Company.find.mockRejectedValue(new Error('Database error'));
      const req = {};
      const res = mockResponse();

      await getCompanies(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Server error' });
    });
  });

  describe('getCompaniesWithAdmins', () => {
    it('should return companies with admins', async () => {
      const companies = [{ name: 'Test Co', admins: [] }];
      // Chain populate to simulate behavior: find().populate()
      Company.find.mockReturnValue({
        populate: jest.fn().mockResolvedValue(companies),
      });
      const req = {};
      const res = mockResponse();

      await getCompaniesWithAdmins(req, res);

      expect(Company.find).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(companies);
    });

    it('should return 500 when an error occurs', async () => {
      Company.find.mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('DB error')),
      });
      const req = {};
      const res = mockResponse();

      await getCompaniesWithAdmins(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Server error' });
    });
  });

  describe('getCompanyById', () => {
    it('should return company if found', async () => {
      const company = { _id: '1', name: 'Test Co', admins: [] };
      Company.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(company),
      });
      const req = { params: { id: '1' } };
      const res = mockResponse();

      await getCompanyById(req, res);

      expect(Company.findById).toHaveBeenCalledWith('1');
      expect(res.json).toHaveBeenCalledWith(company);
    });

    it('should return 404 if company is not found', async () => {
      Company.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });
      const req = { params: { id: '1' } };
      const res = mockResponse();

      await getCompanyById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Company not found' });
    });

    it('should return 500 on error', async () => {
      Company.findById.mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('Error')),
      });
      const req = { params: { id: '1' } };
      const res = mockResponse();

      await getCompanyById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Server error' });
    });
  });

  describe('updateCompany', () => {
    it('should update and return the company', async () => {
      const company = {
        _id: '1',
        name: 'Old Name',
        address: 'Old Address',
        save: jest.fn().mockResolvedValue(true),
      };
      Company.findById.mockResolvedValue(company);
      const req = { params: { id: '1' }, body: { name: 'New Name', address: 'New Address' } };
      const res = mockResponse();

      await updateCompany(req, res);

      expect(Company.findById).toHaveBeenCalledWith('1');
      expect(company.name).toBe('New Name');
      expect(company.address).toBe('New Address');
      expect(company.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(company);
    });

    it('should return 404 if company is not found', async () => {
      Company.findById.mockResolvedValue(null);
      const req = { params: { id: '1' }, body: { name: 'New Name', address: 'New Address' } };
      const res = mockResponse();

      await updateCompany(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Company not found' });
    });

    it('should return 500 on error', async () => {
      Company.findById.mockRejectedValue(new Error('Error'));
      const req = { params: { id: '1' }, body: { name: 'New Name', address: 'New Address' } };
      const res = mockResponse();

      await updateCompany(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Server error' });
    });
  });

  describe('deleteCompany', () => {
    it('should delete the company and return a success message', async () => {
      const company = { _id: '1' };
      Company.findById.mockResolvedValue(company);
      Company.deleteOne.mockResolvedValue({ deletedCount: 1 });
      const req = { params: { id: '1' } };
      const res = mockResponse();

      await deleteCompany(req, res);

      expect(Company.findById).toHaveBeenCalledWith('1');
      expect(Company.deleteOne).toHaveBeenCalledWith({ _id: '1' });
      expect(res.json).toHaveBeenCalledWith({ message: 'Company deleted successfully' });
    });

    it('should return 404 if company not found', async () => {
      Company.findById.mockResolvedValue(null);
      const req = { params: { id: '1' } };
      const res = mockResponse();

      await deleteCompany(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Company not found' });
    });

    it('should return 500 on error', async () => {
      Company.findById.mockRejectedValue(new Error('Error'));
      const req = { params: { id: '1' } };
      const res = mockResponse();

      await deleteCompany(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Server error' });
    });
  });

  describe('checkCompanyNameAndAddressUnique', () => {
    it('should return isUnique false if a different company exists', async () => {
      const existingCompany = { _id: '2', name: 'Test', address: 'Address' };
      Company.findOne.mockResolvedValue(existingCompany);
      const req = { query: { name: 'Test', address: 'Address', companyId: '1' } };
      const res = mockResponse();

      await checkCompanyNameAndAddressUnique(req, res);

      expect(Company.findOne).toHaveBeenCalledWith({ name: 'Test', address: 'Address' });
      expect(res.json).toHaveBeenCalledWith({ isUnique: false });
    });

    it('should return isUnique true if no conflicting company exists', async () => {
      Company.findOne.mockResolvedValue(null);
      const req = { query: { name: 'Test', address: 'Address', companyId: '1' } };
      const res = mockResponse();

      await checkCompanyNameAndAddressUnique(req, res);

      expect(Company.findOne).toHaveBeenCalledWith({ name: 'Test', address: 'Address' });
      expect(res.json).toHaveBeenCalledWith({ isUnique: true });
    });

    it('should return isUnique true if found company matches companyId', async () => {
      const existingCompany = { _id: '1', name: 'Test', address: 'Address' };
      Company.findOne.mockResolvedValue(existingCompany);
      const req = { query: { name: 'Test', address: 'Address', companyId: '1' } };
      const res = mockResponse();

      await checkCompanyNameAndAddressUnique(req, res);

      expect(Company.findOne).toHaveBeenCalledWith({ name: 'Test', address: 'Address' });
      expect(res.json).toHaveBeenCalledWith({ isUnique: true });
    });

    it('should return 500 on error', async () => {
      Company.findOne.mockRejectedValue(new Error('Error'));
      const req = { query: { name: 'Test', address: 'Address', companyId: '1' } };
      const res = mockResponse();

      await checkCompanyNameAndAddressUnique(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Server error' });
    });
  });

  describe('addLocation', () => {
    it('should add a location and return updated company', async () => {
      const company = {
        _id: '1',
        locations: [],
        save: jest.fn().mockResolvedValue(true),
      };
      Company.findById.mockResolvedValue(company);
      const req = { body: { companyId: '1', location: 'New Location' } };
      const res = mockResponse();

      await addLocation(req, res);

      expect(Company.findById).toHaveBeenCalledWith('1');
      expect(company.locations).toContain('New Location');
      expect(company.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Location added successfully',
        company,
      });
    });

    it('should return 404 if company not found', async () => {
      Company.findById.mockResolvedValue(null);
      const req = { body: { companyId: '1', location: 'New Location' } };
      const res = mockResponse();

      await addLocation(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Company not found' });
    });

    it('should return 500 on error', async () => {
      Company.findById.mockRejectedValue(new Error('Error'));
      const req = { body: { companyId: '1', location: 'New Location' } };
      const res = mockResponse();

      await addLocation(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error adding location',
        error: expect.any(Error),
      });
    });
  });

  describe('deleteLocation', () => {
    it('should delete a location and return updated company', async () => {
      const updatedCompany = { _id: '1', locations: [] };
      Company.findByIdAndUpdate.mockResolvedValue(updatedCompany);
      const req = { body: { companyId: '1', location: 'LocationToDelete' } };
      const res = mockResponse();

      await deleteLocation(req, res);

      expect(Company.findByIdAndUpdate).toHaveBeenCalledWith(
        '1',
        { $pull: { locations: 'LocationToDelete' } },
        { new: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Location deleted successfully',
        company: updatedCompany,
      });
    });

    it('should return 404 if company not found', async () => {
      Company.findByIdAndUpdate.mockResolvedValue(null);
      const req = { body: { companyId: '1', location: 'LocationToDelete' } };
      const res = mockResponse();

      await deleteLocation(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Company not found' });
    });

    it('should return 500 on error', async () => {
      Company.findByIdAndUpdate.mockRejectedValue(new Error('Error'));
      const req = { body: { companyId: '1', location: 'LocationToDelete' } };
      const res = mockResponse();

      await deleteLocation(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error deleting location',
        error: expect.any(String),
      });
    });
  });

  describe('toggleCompanyStatus', () => {
    it('should toggle company status and return updated info', async () => {
      const company = {
        _id: '1',
        name: 'Test Co',
        status: 'active',
        save: jest.fn().mockResolvedValue(true),
      };
      Company.findById.mockResolvedValue(company);
      const req = { params: { companyId: '1' } };
      const res = mockResponse();

      await toggleCompanyStatus(req, res);

      expect(Company.findById).toHaveBeenCalledWith('1');
      // status should toggle from 'active' to 'inactive'
      expect(company.status).toBe('inactive');
      expect(company.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Company status updated to inactive',
        company: {
          _id: company._id,
          name: company.name,
          status: company.status,
        },
      });
    });

    it('should return 404 if company not found', async () => {
      Company.findById.mockResolvedValue(null);
      const req = { params: { companyId: '1' } };
      const res = mockResponse();

      await toggleCompanyStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Company not found' });
    });

    it('should return 500 on error', async () => {
      Company.findById.mockRejectedValue(new Error('Error'));
      const req = { params: { companyId: '1' } };
      const res = mockResponse();

      await toggleCompanyStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Error toggling company status',
        error: expect.any(String),
      });
    });
  });
});
