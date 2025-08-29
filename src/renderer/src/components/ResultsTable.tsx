import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import useUserStore from '../stores/useUserStore';
import { BASE_URL } from '../utils/config';
import { CircularProgress } from '@mui/material';

interface Draw {
  id: number;
  draw_name: string;
/////////,
//////////,
//////////,

}

const ResultsTable = (): JSX.Element => {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { user } = useUserStore();

  const fetchDraws = useCallback(async (): Promise<void> => {
    if (!user?.id) {
      toast.error('User not authenticated');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/draws`);

      if (!response.ok) {
        throw new Error('Failed to fetch draws');
      }

      const fetchedDraws = await response.json();

      // Filter completed draws
      const completedDraws = Array.isArray(fetchedDraws)
        ? fetchedDraws.filter(draw => draw.status === 'Completed')
        : [];

      setDraws(completedDraws);
    } catch (error) {
      console.error('Error fetching draws:', error);
      toast.error('Failed to fetch results');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchDraws();
  }, [fetchDraws]);

  return (
    <div className='m-8'>
      <h2 className="text-xl font-bold mb-4">Recent results</h2>

      {isLoading ? (
        <div className="flex justify-center items-center p-8">
          <CircularProgress />
        </div>
      ) : draws.length === 0 ? (
        <div className="text-center p-8 text-gray-500">
          No completed draws found
        </div>
      ) : (
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="text-left">
          <tr>
            <th className="py-2 px-4 border-b">Name</th>
            <th className="py-2 px-4 border-b">Draw type</th>
            <th className="py-2 px-4 border-b">Winners drawn</th>
          </tr>
          </thead>
          <tbody>
          {draws.map((result) => (
            <tr key={result.id}>
              <td className="py-2 px-4 border-b">{result.draw_name}</td>
              <td className="py-2 px-4 border-b">{result.draw_type}</td>
              <td className="py-2 px-4 border-b">
                <button className="bg-yellow-500 text-black py-1 px-3 rounded">
                  {result.number_of_winners}
                </button>
              </td>
            </tr>
          ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ResultsTable;
