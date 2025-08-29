import { useState, useEffect } from "react";
import {BASE_URL} from '../utils/config'
import jsPDF from "jspdf";
import { UserOptions } from "jspdf-autotable"; // Type import
import { ReactElement } from "react";
import {CircularProgress} from '@mui/material'
// Extend jsPDF type definitions
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: UserOptions) => jsPDF;
  }
}

interface Prize {
  prize_name: string;
  grade: string;
  type: string;
}

interface Winner {
  msisdn: string;
  prize: {
    name: string;
    grade: string;
  };
}

interface Draw {
  id: number;
  draw_name: string;

}

interface SearchIconProps {
  className: string;
}

const SearchIcon = ({ className }: SearchIconProps): ReactElement => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`w-5 h-5 ${className}`}
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
};

const Report = (): ReactElement => {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [selectedDraw, setSelectedDraw] = useState<Draw | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  console.log(loading,error)

  // Fetch draws data
  useEffect(() => {
    const fetchDraws = async (): Promise<void> => {
      setLoading(true)
      try {
        const response = await fetch(`${BASE_URL}/winners/report`);
        if (!response.ok) throw new Error('Failed to fetch draws');
        const data = await response.json();
        console.log(data,'the data');
        setDraws(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load draws data');
        setLoading(false);
      }
    };

    fetchDraws();
  }, []);

  // Filter draws based on search and date range
  const filteredDraws = draws.filter(draw => {
    const drawDate = new Date(draw.date);
    const matchesSearch = draw.draw_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDateRange = (!startDate || drawDate >= new Date(startDate)) &&
      (!endDate || drawDate <= new Date(endDate));
    return matchesSearch && matchesDateRange;
  });

// Handle downloading PDF report
  const downloadDrawPdf = (draw):void => {
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(16);
    doc.text(`Draw Report: ${draw.draw_name}`, 14, 20);

    // Add draw details
    doc.setFontSize(12);
    doc.autoTable({
      startY: 30,
      head: [['Field', 'Value']],
      body: [
        ['Draw Name', draw.draw_name],
        ['Draw Type', draw.draw_type],
        ['Coverage', draw.draw_coverage],
        ['Setting', draw.draw_setting],
        ['RC Name', draw.r_c_name],
        ['Created By', draw.created_by],
        ['Date', new Date(draw.date).toLocaleString()],
      ],
    });

    // Add winners table if there are winners
    if (draw.winners && draw.winners.length > 0) {
      doc.addPage();
      doc.text('Winners', 14, 20);
      doc.autoTable({
        startY: 30,
        head: [['Phone Number', 'Prize Name', 'Prize Grade']],
        body: draw.winners.map(winner => [
          winner.msisdn,
          winner.prize.name,
          winner.prize.grade
        ]),
      });
    }

    doc.save(`${draw.draw_name}_report.pdf`);
  };

  return (
    <div className="p-4">
      <div className="pt-4 pl-2 mb-4 font-bold">Draw Report</div>
      <div className="mb-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="search"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Search Draws
            </label>
            <div className="relative">
              <input
                id="search"
                type="text"
                placeholder="Enter Draw Name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <SearchIcon className="text-gray-400" />
              </div>
            </div>
          </div>
          <div>
            <label
              htmlFor="startDate"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Start Date
            </label>
            <input
              id="startDate"
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label
              htmlFor="endDate"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              End Date
            </label>
            <input
              id="endDate"
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {loading ? (<CircularProgress/>): (

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Draw Name</th>
              <th className="p-2 border">Type</th>
              <th className="p-2 border">Coverage</th>
              <th className="p-2 border">Created By</th>
              <th className="p-2 border">Date</th>
              <th className="p-2 border">Actions</th>
            </tr>
            </thead>
            <tbody>
            {filteredDraws.map(draw => (
              <tr key={draw.id} className="hover:bg-gray-50">
                <td className="p-2 border">{draw.draw_name}</td>
                <td className="p-2 border">{draw.draw_type}</td>
                <td className="p-2 border">{draw.draw_coverage}</td>
                <td className="p-2 border">{draw.created_by}</td>
                <td className="p-2 border">{new Date(draw.date).toLocaleString()}</td>
                <td className="p-2 border">
                  <button
                    onClick={() => {
                      setSelectedDraw(draw);
                      setShowModal(true);
                    }}
                    className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedDraw && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-yellow-200 rounded-xl shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-yellow-500">
              <h2 className="text-xl font-semibold text-gray-800">{selectedDraw.draw_name}</h2>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(85vh-8rem)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Draw Details Section */}
                <div className="bg-yellow-100 rounded-lg p-5">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Draw Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Type</span>
                      <span className="font-medium text-gray-900">{selectedDraw.draw_type}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Coverage</span>
                      <span className="font-medium text-gray-900">{selectedDraw.draw_coverage}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Setting</span>
                      <span className="font-medium text-gray-900">{selectedDraw.draw_setting}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">RC Name</span>
                      <span className="font-medium text-gray-900">{selectedDraw.r_c_name || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Created By</span>
                      <span className="font-medium text-gray-900">{selectedDraw.created_by}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Date</span>
                      <span className="font-medium text-gray-900">
                  {new Date(selectedDraw.date).toLocaleString()}
                </span>
                    </div>
                  </div>
                </div>

                {/* Winners Section */}
                <div className="bg-yellow-100 rounded-lg p-5">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Winners</h3>
                  <div className="space-y-4">
                    {selectedDraw.winners && selectedDraw.winners.length > 0 ? (
                      selectedDraw.winners.map((winner, index) => (
                        <div
                          key={index}
                          className="bg-yellow-50 rounded-lg p-4 shadow-sm border border-gray-100"
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Phone</span>
                              <span className="font-medium text-gray-900">{winner.msisdn}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Prize</span>
                              <span className="font-medium text-gray-900">{winner.prize.name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">Grade</span>
                              <span className="font-medium text-gray-900">{winner.prize.grade}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-4">No winners recorded</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-yellow-500 flex justify-end space-x-3">
              <button
                onClick={() => downloadDrawPdf(selectedDraw)}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Download PDF
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-100 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Report;
