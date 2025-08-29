import { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { BASE_URL } from '../utils/config'
import { Participant, User, NewUser } from '../types'
import {
  TextField,
  Paper,
  Table,
  TableBody,
  TableCell,
  CircularProgress,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography
} from '@mui/material'

const Settings = (): JSX.Element => {
  const [users, setUsers] = useState<User[]>([])
  const [newUser, setNewUser] = useState<NewUser>({
    email: '',
    username: '',
    password: '',
    role: 'user',
    isActive: true
  })
  const [participants, setParticipants] = useState<Participant[]>([])
  const [totalParticipants, setTotalParticipants] = useState<number>(0)
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [filteredParticipants, setFilteredParticipants] = useState<Participant[]>([])
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(true)
  const [isLoadingParticipants, setIsLoadingParticipants] = useState<boolean>(true)

  const fetchParticipants = async (): Promise<void> => {
    setIsLoadingParticipants(true)
    try {
      const response = await window.api.getParticipants()
      if (response.success) {
        setParticipants(response.participants ?? [])
        setTotalParticipants(response.total ?? 0)
      }
    } catch (error) {
      toast.error('Failed to fetch participants')
    } finally {
      setIsLoadingParticipants(false)
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchParticipants()
  }, [])
  useEffect(() => {
    const filtered = participants.filter(
      (p) =>
        p.msisdn.includes(searchTerm) ||
        p.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.surname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.county.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredParticipants(filtered)
  }, [participants, searchTerm])

  const fetchUsers = async (): Promise<void> => {
    setIsLoadingUsers(true)
    try {
      const response = await axios.get(`${BASE_URL}/users/get-all-users`)
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to fetch users')
    } finally {
      setIsLoadingUsers(false)
    }
  }

  const handleAddUser = async (): Promise<void> => {
    if (newUser.username && newUser.password && newUser.email) {
      try {
        await axios.post(`${BASE_URL}/users`, newUser)
        toast.success('User added successfully')
        fetchUsers() // Refresh the user list
        setNewUser({ email: '', username: '', password: '', role: 'user', isActive: true })
      } catch (error) {
        console.error('Error adding user:', error)
        toast.error('Failed to add user')
      }
    } else {
      toast.error('Please fill in all fields')
    }
  }

  const handleDeactivateUser = async (id: number): Promise<void> => {
    try {
      await axios.patch(`${BASE_URL}/users/deactivate/${id}`)
      toast.success('User deactivated successfully')
      fetchUsers()
    } catch (error) {
      console.error('Error deactivating user:', error)
      toast.error('Failed to deactivate user')
    }
  }

  const handleToggleBlock = async (id: number, currentStatus: boolean): Promise<void> => {
    try {
      await window.api.toggleParticipantBlock({ id, blocked: !currentStatus })
      toast.success(`Participant ${currentStatus ? 'unblocked' : 'blocked'} successfully`)
      fetchParticipants()
    } catch (error) {
      toast.error('Failed to update participant status')
    }
  }

  return (
    <div className="p-4 bg-white h-screen text-gray-800">
      <h1 className="font-bold text-2xl mb-4">Settings</h1>
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Add New User</h2>
        <div className="flex items-center space-x-4">
          <input
            type="email"
            placeholder="Enter email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="border border-gray-300 p-2 rounded"
          />
          <input
            type="text"
            placeholder="Enter username"
            value={newUser.username}
            onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
            className="border border-gray-300 p-2 rounded"
          />
          <input
            type="password"
            placeholder="Enter Password"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            className="border border-gray-300 p-2 rounded"
          />
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            className="border border-gray-300 p-2 rounded"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button onClick={handleAddUser} className="bg-yellow-500 text-black px-4 py-2 rounded">
            Add User
          </button>
        </div>
      </div>
      <div>
        <h2 className="font-semibold mb-2">User List</h2>
        {isLoadingUsers ? (
          <div className="flex justify-center p-4">
            <CircularProgress />
          </div>
        ) : (
          <table className="min-w-full bg-white border border-gray-200 border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border border-gray-200">Username</th>
                <th className="py-2 px-4 border border-gray-200">Email</th>
                <th className="py-2 px-4 border border-gray-200">Role</th>
                <th className="py-2 px-4 border border-gray-200">Status</th>
                <th className="py-2 px-4 border border-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className={user.isActive ? '' : 'bg-gray-200'}>
                  <td className="py-2 px-4 border border-gray-200">{user.username}</td>
                  <td className="py-2 px-4 border border-gray-200">{user.email}</td>
                  <td className="py-2 px-4 border border-gray-200">{user.role}</td>
                  <td className="py-2 px-4 border border-gray-200">
                    {user.isActive ? 'Active' : 'Inactive'}
                  </td>
                  <td className="py-2 px-4 border border-gray-200">
                    {user.isActive && (
                      <button
                        onClick={() => handleDeactivateUser(user.id)}
                        className="bg-yellow-500 text-black px-4 py-2 rounded"
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {isLoadingParticipants ? (
        <div className="flex justify-center p-4">
          <CircularProgress />
        </div>
      ) : (
        <div className="mt-8">
          <Typography variant="h5" className="mb-4">
            Participants Management
            <span className="ml-2 text-lg text-gray-600">(Total: {totalParticipants})</span>
          </Typography>

          <TextField
            fullWidth
            label="Search participants"
            variant="outlined"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="mb-4"
          />

          <TableContainer component={Paper} sx={{ maxHeight: 440 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>MSISDN</TableCell>
                  <TableCell>First Name</TableCell>
                  <TableCell>Surname</TableCell>
                  <TableCell>County</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Points</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredParticipants
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((participant) => (
                    <TableRow key={participant.id}>
                      <TableCell>{participant.msisdn}</TableCell>
                      <TableCell>{participant.first_name}</TableCell>
                      <TableCell>{participant.surname}</TableCell>
                      <TableCell>{participant.county}</TableCell>
                      <TableCell>{participant.location}</TableCell>
                      <TableCell>{participant.total_points}</TableCell>
                      <TableCell>
                        {participant.is_blocked
                          ? 'Blocked'
                          : participant.is_winner
                            ? 'Winner'
                            : 'Active'}
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => handleToggleBlock(participant.id, participant.is_blocked)}
                          className={`px-3 py-1 rounded text-white ${
                            participant.is_blocked ? 'bg-green-500' : 'bg-red-500'
                          }`}
                        >
                          {participant.is_blocked ? 'Unblock' : 'Block'}
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={filteredParticipants.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}  // <-- Fixed here
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setRowsPerPage(parseInt(e.target.value, 10))
              setPage(0)
            }}
          />
        </div>
      )}
    </div>
  )
}

export default Settings
