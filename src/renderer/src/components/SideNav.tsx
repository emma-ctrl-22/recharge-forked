import { ReactNode, useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { FaTicketAlt, FaGift, FaFileAlt, FaCog, FaHome, FaSignOutAlt, FaTrash, FaDatabase } from 'react-icons/fa'
import useUserStore from '../stores/useUserStore' // Adjust the import path
import UserProfile from './UserProfile' // Adjust the import path
import { CircularProgress } from '@mui/material'
import { toast } from 'react-hot-toast'
import { GiGameConsole } from "react-icons/gi";

interface NavItemProps {
  to: string
  icon: ReactNode
  label: string
  isDisabled?: boolean
  onClick?: () => void
}

interface ImportStats {
  processed: number
  skipped: number
  errors: number
}

const NavItem: React.FC<NavItemProps> = ({
  to,
  icon,
  label,
  isDisabled = false,
  onClick
}: NavItemProps) => (
  <li className="rounded-sm">
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center p-2 space-x-3 rounded-md mx-2 ${
          isActive && !isDisabled
            ? 'bg-yellow-400 text-black'
            : isDisabled
              ? 'text-gray-400 pointer-events-none'
              : 'hover:bg-gray-200'
        }`
      }
    >
      {icon}
      <h2 className="font-semibold">{label}</h2>
    </NavLink>
  </li>
)

const SideNav: React.FC = () => {
  const { user, logout } = useUserStore() // Fetch user from Zustand store
  const navigate = useNavigate()
  const [participantsCount, setParticipantsCount] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [importStats, setImportStats] = useState<ImportStats | null>(null)
  const handleLogout = (): void => {
    logout()
    navigate('/')
  }

  const checkParticipantsCount = async ():Promise<void> => {
    try {
      const result = await window.api.getParticipantsCount()
      if (result.success) {
        setParticipantsCount(result.count || 0)
      }
    } catch (error) {
      console.error('Error checking participants:', error)
    }
  }

  useEffect(() => {
    checkParticipantsCount()
    // Set up an interval to check every minute
    const interval = setInterval(checkParticipantsCount, 60000)
    return (): void => clearInterval(interval)
  }, [])

  const handleImportData = async (): Promise<void> => {
    setIsLoading(true)
    setImportStats(null)

    try {
      const result = await window.api.importCSV()
      console.log(result, 'the results')
      if (result.success && result.stats) {
        setImportStats(result.stats)
        await checkParticipantsCount() // Refresh participant count
        toast.success(
          <div>
            <p>Successfully imported data:</p>
            <ul>
              <li>• Processed: {result.stats.processed}</li>
              <li>• Skipped: {result.stats.skipped}</li>
              {result.stats.errors > 0 && (
                <li className="text-yellow-500">• Errors: {result.stats.errors}</li>
              )}
            </ul>
          </div>,
          { duration: 5000 }
        )
      } else {
        toast.error(result.error || 'Failed to import data')
      }
    } catch (error) {
      console.error('Error importing data:', error)
      toast.error('Failed to import data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearData = async ():Promise<void> => {
      setIsLoading(true)
      try {
        await window.api.clearParticipants()
        await checkParticipantsCount()
      } catch (error) {
        console.error('Error clearing participants:', error)
      } finally {
        setIsLoading(false)
      }
  }

  return (
    <div className="fixed top-8 left-0 w-60 h-[calc(100vh-8px)] bg-white border-r shadow-md flex flex-col">
      {/* User Profile Component */}
      <UserProfile toggleSidebar={() => {}} />

      <div className="mt-2">
        <ul className="pt-2 pb-4 space-y-1 text-md list-none">
          {/* Render links based on user role */}
          {user?.role === 'admin' ? (
            <>
              <NavItem to="/app/dashboard" icon={<FaHome className="ml-4" />} label="Dashboard" />
              <NavItem to="/app/raffles" icon={<FaTicketAlt className="ml-4" />} label="Draws" />
              <NavItem to="/app/prizes" icon={<FaGift className="ml-4" />} label="Prizes" />
              <NavItem to="/app/report" icon={<FaFileAlt className="ml-4" />} label="Report" />
              <NavItem to="/app/settings" icon={<FaCog className="ml-4" />} label="Settings" />
              <NavItem to="/app/test" icon={<GiGameConsole className="ml-4" />} label="Lucky Draw" />
            </>
          ) : (
            <>
              <NavItem to="/app/dashboard" icon={<FaHome className="ml-4" />} label="Dashboard" />
              <NavItem to="/app/raffles" icon={<FaTicketAlt className="ml-4" />} label="Draws" />
              <NavItem to="/app/test" icon={<GiGameConsole className="ml-4" />} label="Lucky Draw" />
            </>
          )}
        </ul>
      </div>

      <NavItem
        to="/login"
        icon={<FaSignOutAlt className="ml-4" />}
        label="Logout"
        onClick={handleLogout}
      />

      {/* Data Status Box */}
      <div className="p-4 border-t mt-44">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center space-x-2">
              <FaDatabase className="text-gray-600" />
              <span>Participants:</span>
            </span>
            <span className="font-semibold">
              {participantsCount === null ? '...' : participantsCount}
            </span>
          </div>

          {participantsCount === 0 ? (
            <div className="space-y-2">
              <button
                onClick={handleImportData}
                disabled={isLoading}
                className="w-full px-4 py-2 text-sm bg-yellow-400 hover:bg-yellow-500 text-black rounded-md transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <CircularProgress size={16} className="mr-2" />
                    <span>Importing Data...</span>
                  </>
                ) : (
                  <>
                    <FaDatabase className="text-xs" />
                    <span>Import Data</span>
                  </>
                )}
              </button>

              {importStats && (
                <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                  <div className="flex justify-between">
                    <span>Processed:</span>
                    <span className="font-medium">{importStats.processed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Skipped:</span>
                    <span className="font-medium">{importStats.skipped}</span>
                  </div>
                  {importStats.errors > 0 && (
                    <div className="flex justify-between text-red-500">
                      <span>Errors:</span>
                      <span className="font-medium">{importStats.errors}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleClearData}
              disabled={isLoading}
              className="w-full px-4 py-2 text-sm bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <span>Loading...</span>
              ) : (
                <>
                  <FaTrash className="text-xs" />
                  <span>Clear Data</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default SideNav
