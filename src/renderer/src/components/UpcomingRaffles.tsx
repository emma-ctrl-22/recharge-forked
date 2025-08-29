import { useState, useEffect ,useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast'
import { BASE_URL } from '../utils/config'
import { CircularProgress } from '@mui/material';

interface Author {
  id: number;
  username: string;
}

interface Draw {
  id: number;
  draw_name: string;
////////,
///////,
///////
}

interface EditFormData {
  name: string;
  drawType: string;
  winners: string;
}

const UpcomingRaffles = ():JSX.Element => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentEditIndex, setCurrentEditIndex] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({
    name: '',
    drawType: '',
    winners: '',
  });
  const [draws, setDraws] = useState<Draw[]>([]);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedDraw, setSelectedDraw] = useState<Draw | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const fetchDraws = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/draws`);
      console.log(response,'fethc draw');

      if (!response.ok) {
        throw new Error('Failed to fetch draws');
      }

      const data = await response.json();
      console.log(data,'fethc draw data');
      // Handle response data
      const drawsArray: Draw[] = Array.isArray(data) ? data : [data];
      const pendingDraws = drawsArray.filter(draw => draw.status === 'Pending');
      setDraws(pendingDraws);
    } catch (error) {
      console.error('Error fetching draws:', error);
      toast.error('Failed to fetch draws');
    }finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDraws();
  }, [fetchDraws]);

  // Add missing functions
  const handleCloseModal = (): void => {
    setShowModal(false);
    setSelectedDraw(null);
  };

  const handleCancelEdit = (): void => {
    setIsEditing(false);
    setCurrentEditIndex(null);
    setEditFormData({
      name: '',
      drawType: '',
      winners: ''
    });
  };

  const handleToggleAction = async (index: number): Promise<void> => {
    const draw = draws[index];
    if (draw.status === 'Pending') {
      setIsLoading(true);
      try {
        // Fetch prize details for this specific draw
        const prizeResponse = await fetch(`${BASE_URL}/prizes/${draw.price_selection}`);
        if (!prizeResponse.ok) {
          throw new Error('Failed to fetch prize details');
        }

        const prizeData = await prizeResponse.json();

        // Navigate with both draw and prize data
        navigate('/app/winners', {
          state: {
            draw,
            eligible_points: prizeData.eligible_points
          }
        });
      } catch (error) {
        console.error('Error fetching prize details:', error);
        toast.error('Failed to fetch prize details');
      } finally {
        setIsLoading(false);
      }
      return;
    }
  };

  const handleEditButtonClick = (index: number): void => {
    const draw = draws[index];
    setCurrentEditIndex(index);
    setEditFormData({
      name: draw.draw_name,
      drawType: draw.draw_type,
      winners: draw.number_of_winners.toString(),
    });
    setIsEditing(true);
  };

  const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveEdit = async (): Promise<void> => {
    if (currentEditIndex === null) return;
    setIsLoading(true);
    try {
      const draw = draws[currentEditIndex];
      const updatedDraw = {
        ...draw,
        DrawName: editFormData.name,
        DrawType: editFormData.drawType as Draw['draw_type'],
        numberOfWinners: parseInt(editFormData.winners, 10),
      };

      const response = await fetch(`${BASE_URL}/draws/${updatedDraw.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedDraw),
      });

      if (!response.ok) {
        throw new Error('Failed to update draw');
      }

      await fetchDraws(); // Refresh draws after update
      setIsEditing(false);
      setCurrentEditIndex(null);
      toast.success('Draw updated successfully');
    } catch (error) {
      console.error('Error saving draw:', error);
      toast.error('Failed to update draw');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowModal = (draw: Draw): void => {
    setSelectedDraw(draw);
    setShowModal(true);
  };

  return (
    <div className="m-8">
      <h2 className="text-xl font-bold mb-4">Upcoming Raffles</h2>
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <CircularProgress />
        </div>
      )}
      {isEditing && (
        <div className="mb-4 p-4 bg-gray-100 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Edit Raffle</h3>
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <input
                type="text"
                name="name"
                value={editFormData.name}
                onChange={handleEditFormChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Draw Type</label>
              <input
                type="text"
                name="drawType"
                value={editFormData.drawType}
                onChange={handleEditFormChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Winners</label>
              <input
                type="text"
                name="winners"
                value={editFormData.winners}
                onChange={handleEditFormChange}
                className="w-full p-2 border rounded"
              />
            </div>
          </div>
          <div className="mt-4 space-x-2">
            <button
              className="bg-blue-500 text-white py-2 px-4 rounded disabled:bg-gray-400"
              onClick={handleSaveEdit}
              disabled={isLoading}
            >
              {isLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                "Save"
              )}
            </button>
            <button
              className="bg-gray-500 text-white py-2 px-4 rounded"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <table className="min-w-full bg-white border border-gray-200 rounded-lg">
        <thead className="text-left">
        <tr>
          <th className="py-2 pl-4 border-b">Name</th>
          <th className="py-2 border-b">Draw Type</th>
          <th className="py-2 border-b">Winners</th>
          <th className="py-2 border-b">Actions</th>
          <th className="py-2 border-b"></th>
        </tr>
        </thead>
        <tbody>
        {draws.map((draw, index) => (
          <tr key={draw.id} onClick={() => handleShowModal(draw)}>
            <td className="py-2 px-4 border-b">{draw.draw_name}</td>
            <td className="py-2 px-4 border-b">{draw.draw_type}</td>
            <td className="py-2 px-4 border-b">
              <small className="bg-yellow-500 text-black py-1 px-2 rounded">
                {draw.number_of_winners}
              </small>
            </td>
            <td className="py-2 px-4 border-b">
              {draw.status === 'Pending' ? (
                <button
                  className="bg-green-500 text-white py-1 px-3 rounded"
                  onClick={() => handleToggleAction(index)}
                >
                  Start
                </button>
              ) : (
                <button
                  className="bg-red-500 text-white py-1 px-3 rounded"
                  onClick={() => handleToggleAction(index)}
                >
                  Ongoing
                </button>
              )}
            </td>
            <td className="py-2 px-4 border-b">
              <button
                className="bg-blue-500 text-white py-1 px-3 rounded"
                onClick={() => handleEditButtonClick(index)}
              >
                View
              </button>
            </td>
          </tr>
        ))}
        </tbody>
      </table>

      {showModal && selectedDraw && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg w-1/3">
            <h3 className="text-lg font-bold mb-4">Draw Information</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <strong>Name:</strong> {selectedDraw.draw_name}
              </div>
              <div>
                <strong>Draw Type:</strong> {selectedDraw.draw_type}
              </div>
              <div>
                <strong>Number of Winners:</strong> {selectedDraw.number_of_winners}
              </div>
              <div>
                <strong>Status:</strong> {selectedDraw.status}
              </div>
              <div>
                <strong>Spin Time:</strong> {selectedDraw.spin_time} seconds
              </div>
              <div>
                <strong>Draw Coverage:</strong> {selectedDraw.draw_coverage}
              </div>
              <div>
                <strong>RC Name:</strong> {selectedDraw.r_c_name}
              </div>
              <div>
                <strong>Draw Setting:</strong> {selectedDraw.draw_setting}
              </div>
              <div>
                <strong>Price Selection:</strong> {selectedDraw.price_selection}
              </div>
              <div className='mt-6'>
                <strong>Author:</strong> {selectedDraw.Author.username}
              </div>
              <div>
                <strong>Created At:</strong> {new Date(selectedDraw.createdAt).toLocaleString()}
              </div>
              <div>
                <strong>Updated At:</strong> {new Date(selectedDraw.updatedAt).toLocaleString()}
              </div>
            </div>
            <button
              className="mt-4 bg-red-500 text-white py-2 px-4 rounded"
              onClick={handleCloseModal}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpcomingRaffles;
