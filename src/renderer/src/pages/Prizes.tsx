import { useState, useEffect } from 'react'
import axios from 'axios'
// import Momo from '../assets/Momo.png'
import { BASE_URL } from '../utils/config'
import { toast } from 'react-hot-toast'
import CircularProgress from '@mui/material/CircularProgress';
import { Prize } from '../types'

const Prizes = ():JSX.Element => {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newPrizeName, setNewPrizeName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [numberOfDraws, setNumberOfDraws] = useState(0);
  const [totalReach, setTotalReach] = useState(0);
  const [eligiblePoints, setEligiblePoints] = useState(0);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedPrizeType, setSelectedPrizeType] = useState<'Grand' | 'Weekly'>('Grand');
  const [isEditingPrize, setIsEditingPrize] = useState(false);
  const [editPrizeId, setEditPrizeId] = useState<number | null>(null);
  console.log(totalReach)

  const fetchPrizes = async ():Promise<void> => {
    setLoading(true); // Start loading
    try {
      const response = await axios.get(`${BASE_URL}/prizes`)
      setPrizes(response.data)
    } catch (error) {
      console.error('Error fetching prizes:', error)
    } finally {
      setLoading(false); // End loading
    }
  }

  useEffect(() => {
    fetchPrizes()
  }, [])

  // Prize handling
  const handleAddPrize = async (): Promise<void> => {
    // Validate inputs
    if (
      !newPrizeName ||
      !selectedGrade ||
      eligiblePoints <= 0 ||
      quantity <= 0 ||
      numberOfDraws <= 0
    ) {
      toast.error(
        'Please fill all fields correctly. No field should be empty, and numbers must be greater than zero.'
      )
      return
    }

    const newPrizeObj = {
      grade: selectedGrade,
      prize_name: newPrizeName,
      quantity,
      number_of_draws: numberOfDraws,
      total_reach: totalReach, // Use the user-entered total reach
      eligible_points: eligiblePoints,
      type: selectedPrizeType,
    };

    try {
      await toast.promise(
        isEditingPrize && editPrizeId
          ? axios.put(`${BASE_URL}/prizes/${editPrizeId}`, newPrizeObj)
          : axios.post(`${BASE_URL}/prizes`, newPrizeObj),
        {
          loading: 'Loading...',
          success: 'Prize saved successfully!',
          error: 'Error saving prize!'
        }
      );
      fetchPrizes();
      resetPrizeForm();
    } catch (error) {
      console.error('Error adding/updating prize:', error)
    }
  }

  const resetPrizeForm = (): void => {
    setNewPrizeName('')
    setQuantity(1)
    setNumberOfDraws(0)
    setTotalReach(0) // Reset total reach
    setEligiblePoints(0)
    setSelectedGrade('')
    setIsEditingPrize(false)
    setEditPrizeId(null)
    setSelectedPrizeType('Grand')
  }

  const handleEditPrize = (prize: Prize): void => {
    setNewPrizeName(prize.prize_name)
    setQuantity(prize.quantity)
    setNumberOfDraws(prize.number_of_draws)
    setTotalReach(prize.total_reach) // Set total reach from prize data
    setEligiblePoints(prize.eligible_points)
    setSelectedGrade(prize.grade)
    setIsEditingPrize(true)
    setEditPrizeId(prize.id)
    setSelectedPrizeType(prize.type)
  }

  const handleDeletePrize = async (id: number): Promise<void> => {
    try {
      await toast.promise(
        axios.delete(`${BASE_URL}/prizes/${id}`),
        {
          loading: 'Loading...',
          success: 'Prize deleted successfully!',
          error: 'Error deleting prize!',
        }
      );
      fetchPrizes();
    } catch (error) {
      console.error('Error deleting prize:', error);
    }
  };

  const renderPrizesTable = ():JSX.Element => (
    <div className="overflow-auto h-60 m-4">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="border p-2">Grade</th>
            <th className="border p-2">Prize Name</th>
            <th className="border p-2">Quantity</th>
            <th className="border p-2">Number of Draws</th>
            <th className="border p-2">Total Reach</th>
            <th className="border p-2">Eligible Points</th>
            <th className="border p-2">Type</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {prizes.map((prize) => (
            <tr key={prize.id}>
              <td className="border p-2">{prize.grade}</td>
              <td className="border p-2">{prize.prize_name}</td>
              <td className="border p-2">{prize.quantity}</td>
              <td className="border p-2">{prize.number_of_draws}</td>
              <td className="border p-2">{prize.total_reach}</td>
              <td className="border p-2">{prize.eligible_points}</td>
              <td className="border p-2">{prize.type}</td>
              <td className="border p-2">
                <button
                  className="p-2 bg-blue-500 text-white rounded mr-2"
                  onClick={() => handleEditPrize(prize)}
                >
                  Edit
                </button>
                <button
                  className="p-2 bg-red-500 text-white rounded"
                  onClick={() => handleDeletePrize(prize.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="">
      <div className="w-full flex flex-row justify-between h-14 mb-2">
        <h2 className="text-2xl font-bold text-black ml-4">Prizes</h2>
      </div>

      <div className="mx-4 m-2">
        <h2 className="font-bold text-xl mb-4">Add New Prize</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block mb-1">Prize Name</label>
            <input
              type="text"
              className="p-2 border rounded w-full"
              placeholder="Enter prize name"
              value={newPrizeName}
              onChange={(e) => setNewPrizeName(e.target.value)}
            />
          </div>

          <div>
            <label className="block mb-1">Quantity</label>
            <input
              type="number"
              className="p-2 border rounded w-full"
              placeholder="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block mb-1">Number of Draws</label>
            <input
              type="number"
              className="p-2 border rounded w-full"
              placeholder="Number of Draws"
              value={numberOfDraws}
              onChange={(e) => setNumberOfDraws(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block mb-1">Total Reach</label>
            <input
              type="number"
              className="p-2 border rounded w-full"
              placeholder="Total Reach"
              value={totalReach} // User-entered total reach
              onChange={(e) => setTotalReach(Number(e.target.value))} // Allow user to set total reach
            />
          </div>

          <div>
            <label className="block mb-1">Eligible Points</label>
            <input
              type="number"
              className="p-2 border rounded w-full"
              placeholder="Eligible Points"
              value={eligiblePoints}
              onChange={(e) => setEligiblePoints(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block mb-1">Type</label>
            <select
              className="p-2 border rounded w-full"
              value={selectedPrizeType}
              onChange={(e) => setSelectedPrizeType(e.target.value as 'Grand' | 'Weekly')}
            >
              <option value="Grand">Grand</option>
              <option value="Weekly">Weekly</option>
            </select>
          </div>

          <div>
            <label className="block mb-1">Grade</label>
            <select
              className="p-2 border rounded w-full"
              value={selectedGrade}
              onChange={(e) =>
                setSelectedGrade(e.target.value as 'Category 1' | 'Category 2' | 'Category 3' | 'Category 4' | 'Category 5')
              }
            >
              <option value="Category 1">Category 1</option>
              <option value="Category 2">Category 2</option>
              <option value="Category 3">Category 3</option>
              <option value="Category 4">Category 4</option>
              <option value="Category 5">Category 5</option>
            </select>
          </div>
        </div>

        <button className="p-2 bg-yellow-400 text-black rounded" onClick={handleAddPrize}>
          {isEditingPrize ? 'Update Prize' : 'Add Prize'}
        </button>
      </div>

      <h2 className="font-bold text-xl m-4">All Prizes</h2>
      {loading ? (
        <div className="flex justify-center items-center h-60">
          <CircularProgress />
        </div>
      ) : (
        renderPrizesTable()
      )}
    </div>
  )
}

export default Prizes
