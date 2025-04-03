import React, { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { jsPDF } from 'jspdf';

const RecentAccessDoors = ({ accessRecords }) => {
  const itemsPerPage = 8;
  const [currentPage, setCurrentPage] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filteredRecords, setFilteredRecords] = useState(accessRecords);

  // Calculate total pages
  const totalPages = Math.ceil(accessRecords.length / itemsPerPage);

  // Get the current page data
  const currentRecords = accessRecords.slice(
    currentPage * itemsPerPage,
    currentPage * itemsPerPage + itemsPerPage
  );

  // Handlers for pagination
  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handlePageClick = (pageIndex) => {
    setCurrentPage(pageIndex);
  };

  const handleGenerateReport = () => {
    if (startDate && endDate) {
      const filtered = accessRecords.filter((record) => {
        const entryDate = new Date(record.entryTime);
        return entryDate >= new Date(startDate) && entryDate <= new Date(endDate);
      });

      setFilteredRecords(filtered);
      setCurrentPage(0); // Reset to the first page after filtering

      // Generate the PDF report
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("Access Records Report", 20, 20);
      
      // Table headers
      doc.setFontSize(12);
      doc.text("Door Code", 20, 40);
      doc.text("Room Name", 50, 40);
      doc.text("Location", 90, 40);
      doc.text("User", 130, 40);
      doc.text("Entry Time", 170, 40);
      doc.text("Exit Time", 210, 40);

      // Table rows
      let rowY = 50;
      filtered.forEach((record, index) => {
        doc.text(record.doorCode, 20, rowY);
        doc.text(record.roomName, 50, rowY);
        doc.text(record.location, 90, rowY);
        doc.text(record.user ? `${record.user.firstName} ${record.user.lastName}` : 'Unknown User', 130, rowY);
        doc.text(new Date(record.entryTime).toLocaleString(), 170, rowY);
        doc.text(record.exitTime ? new Date(record.exitTime).toLocaleString() : 'Still in the room', 210, rowY);
        rowY += 10;
      });

      // Save PDF
      doc.save("Access_Records_Report.pdf");
      toast.success('Report Generated');
    } else {
      toast.error('Please select both start and end dates');
    }
  };

  return (
    <div className="p-4 border dark:border-none rounded-lg shadow-sm bg-white dark:bg-slate-600">
      <ToastContainer />
      <div className="flex justify-between items-center gap-4 mb-4">
      <h2 className="text-xl font-semibold dark:text-slate-100 mb-4">Recent Access</h2>
        {/* Date Range Inputs */}
        <div className="flex items-center gap-2">
          <label className="hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">From:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border dark:border-none px-4 py-2 rounded dark:bg-slate-700 dark:text-slate-300"
            placeholder='Start Date'
          />
          <label className="hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">To:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border dark:border-none px-4 py-2 rounded dark:bg-slate-700 dark:text-slate-300"
            placeholder='End Date'
          />
          <button
            onClick={handleGenerateReport}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Table */}
      <div>
        <table className="w-full mt-4 bg-white dark:bg-slate-700 shadow-md rounded-lg overflow-hidden">
          <thead>
            <tr className="text-left bg-gray-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-b border-gray-300 dark:border-slate-400">
              <th className="p-4">Door Code</th>
              <th className="p-4">Room Name</th>
              <th className="p-4">Location</th>
              <th className="p-4">User</th>
              <th className="p-4">Entry Time</th>
              <th className="p-4">Exit Time</th>
            </tr>
          </thead>
          <tbody>
            {currentRecords.map((record, index) => (
              <tr key={index} className="hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
                <td className="p-3 border-t  border-gray-400 dark:border-slate-500">{record.doorCode}</td>
                <td className="p-3 border-t  border-gray-400 dark:border-slate-500">{record.roomName}</td>
                <td className="p-3 border-t  border-gray-400 dark:border-slate-500">{record.location}</td>
                <td className="p-3 border-t  border-gray-400 dark:border-slate-500">
                  {record.user
                    ? `${record.user.firstName} ${record.user.lastName}`
                    : 'Unknown User'}
                </td>
                <td className="p-3 border-t  border-gray-400 dark:border-slate-500">{new Date(record.entryTime).toLocaleString()}</td>
                <td className="p-3 border-t  border-gray-400 dark:border-slate-500">{record.exitTime ? new Date(record.exitTime).toLocaleString() : 'Still in the room'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={handlePrev}
          disabled={currentPage === 0}
          className={`px-4 py-2 rounded ${
            currentPage === 0 ? 'bg-gray-200 text-gray-400 dark:bg-slate-500 cursor-not-allowed' : 'bg-blue-600 dark:bg-slate-800 text-white hover:bg-blue-700'
          }`}
        >
          Previous
        </button>

        {/* Page Numbers */}
        <div className="flex gap-2">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              onClick={() => handlePageClick(index)}
              className={`px-3 py-1 rounded ${
                currentPage === index ? 'bg-blue-700 dark:bg-slate-800 text-white' : 'bg-gray-200 dark:bg-slate-500 dark:text-gray-100 text-gray-600 hover:bg-gray-300'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages - 1}
          className={`px-4 py-2 rounded ${
            currentPage === totalPages - 1 ?  'bg-gray-200 text-gray-400 dark:bg-slate-500 cursor-not-allowed' : 'bg-blue-600 dark:bg-slate-800 text-white hover:bg-blue-700'
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default RecentAccessDoors;