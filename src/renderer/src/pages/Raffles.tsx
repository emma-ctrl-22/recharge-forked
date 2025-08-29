import { useState, useEffect } from 'react'
// import MoMo from '../assets/Momo.png'
import { counties } from '../assets/regionsData'
import { Button } from '@mui/material'
import ComputerIcon from '@mui/icons-material/Computer'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { DrawType, SpinTimeType, DrawSetting, DrawCoverage, CategoryType, Prize, DrawData } from '../types'
import { BASE_URL } from '../utils/config'
import useUserStore from '../stores/useUserStore'

const Raffles = ():JSX.Element => {
  const [selectedRegionButton, setSelectedRegionButton] = useState<DrawSetting>('National')
  const [selectedDrawButton, setSelectedDrawButton] = useState<DrawType>('Single')
  // const [numberOfDraws, setNumberOfDraws] = useState<number>(1)
  // const [selectedRegion, setSelectedRegion] = useState<string>('')
  // const [selectedCounty, setSelectedCounty] = useState<string>('')
  // const [spinTime, setSpinTime] = useState<number>(15)
  // const [selectedDrawType, setSelectedDrawType] = useState<DrawCoverage>('Weekly')
  // const [drawName, setDrawName] = useState<string>('')
  // const [selectedArea, setSelectedArea] = useState<string>('')
  // const [prizesData, setPrizesData] = useState<Prize[]>([])
  // const [selectedPrizeId, setSelectedPrizeId] = useState<string>('')
  // const [selectedCategoryType, setSelectedCategoryType] = useState<CategoryType>(1)

  // Fetch user data from the user store
  const { user } = useUserStore()

  const navigate = useNavigate()
  console.log(selectedRegion, selectedCounty)
  useEffect(() => {
    const fetchPrizes = async (): Promise<void> => {
      try {
        const response = await axios.get(`${BASE_URL}/prizes`)
        setPrizesData(response.data)
        console.log(response, 'the prizes ')
      } catch (error) {
        console.error('Error fetching prizes:', error)
      }
    }
    fetchPrizes()
  }, [])

  const handleRegionButtonClick = (buttonName: DrawSetting): void => {
    setSelectedRegionButton(buttonName)
    setSelectedRegion('')
    setSelectedCounty('')
    setSelectedArea('')
  }

  const handleCategoryTypeChange = (type: CategoryType): void => {
    setSelectedCategoryType(type)
  }

  const handleDrawButtonClick = (buttonName: DrawType): void => {
    setSelectedDrawButton(buttonName)
    if (buttonName === 'Single') {
      setNumberOfDraws(1)
    }
  }

  const handleNumberOfDrawsChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 1) {
      setNumberOfDraws(value)
    }
  }

  const handleDrawTypeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value as DrawCoverage
    if (value === 'Weekly' || value === 'Grand') {
      setSelectedDrawType(value)
    }
  }

  const prizeOptions = prizesData.filter((prize) => prize.type === selectedDrawType)

  const handlePrizeChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setSelectedPrizeId(e.target.value)
  }

  const handleSpinTimeChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const value = parseInt(e.target.value, 10) as SpinTimeType
    setSpinTime(value)
  }

  const saveDrawToDatabase = async (drawData: DrawData): Promise<void> => {
    try {
      const response = await axios.post(`${BASE_URL}/draws`, drawData)
      console.log(response, 'save the draw response')
      toast.success('Draw saved successfully!')
      resetForm()
    } catch (error) {
      console.error('Error saving draw:', error)
      toast.error('Error saving draw.')
    }
  }

  const resetForm = (): void => {
    setNumberOfDraws(1)
    setSelectedRegion('')
    setSelectedCounty('')
    setSelectedArea('')
    setDrawName('')
    setSpinTime(15)
  }

  const handleSaveDraw = async (): Promise<void> => {
    if (!user?.id) {
      toast.error('User not authenticated')
      return
    }

    const drawData: DrawData = {
      DrawName: drawName,
///,/////,/////,////
    }

    try {
      await saveDrawToDatabase(drawData)
      // Navigate to winners screen with draw data
      // navigate('/app/winners', {
      //   state: {
      //     drawData,
      //     savedDraw: true
      //   }
      // });
    } catch (error) {
      console.error('Error saving draw:', error)
      toast.error('Error saving draw.')
    }
  }

  const handleStartDraw = async (): Promise<void> => {
    if (!user?.id) {
      toast.error('User not authenticated')
      return
    }

    const drawData: DrawData = {
      DrawName: drawName,
/////,////,///
    }

    // Navigate to winners screen with draw configuration
    navigate('/app/winners', {
      state: {
        drawData,
        savedDraw: false
      }
    })
  }

  // Fix the map functions in JSX
  const renderCategoryButtons = (): JSX.Element => (
    <div className="flex space-x-6 w-96">
      {([1, 2, 3] as CategoryType[]).map((type) => (
        <button
          key={type}
          className={`py-2 px-4 border rounded w-1/3 text-center ${
            selectedCategoryType === type ? 'bg-yellow-400 font-bold' : ''
          }`}
          onClick={() => handleCategoryTypeChange(type)}
        >
          {type}
        </button>
      ))}
    </div>
  )

  const renderRegionButtons = (): JSX.Element => (
    <div className="flex space-x-6 w-96">
      {(['National', 'County'] as DrawSetting[]).map((region) => (
        <button
          key={region}
          className={`py-2 px-4 border rounded w-1/3 text-center ${
            selectedRegionButton === region ? 'bg-yellow-400 font-bold' : ''
          }`}
          onClick={() => handleRegionButtonClick(region)}
        >
          {region}
        </button>
      ))}
    </div>
  )

  const renderDrawTypeButtons = (): JSX.Element => (
    <div className="space-y-4">
      <div className="flex space-x-6 w-96">
        {(['Single', 'Multiple'] as DrawType[]).map((type) => (
          <button
            key={type}
            className={`py-2 px-4 border rounded w-1/2 text-center ${
              selectedDrawButton === type ? 'bg-yellow-400 font-bold' : ''
            }`}
            onClick={() => handleDrawButtonClick(type)}
          >
            {type}
          </button>
        ))}
      </div>
      {selectedDrawButton === 'Multiple' && (
        <div className="mt-4">
          <label className="text-lg font-semibold block mb-2">Number of Winners</label>
          <input
            type="number"
            min="1"
            className="w-96 p-3 border rounded bg-slate-300"
            value={numberOfDraws}
            onChange={handleNumberOfDrawsChange}
          />
        </div>
      )}
    </div>
  )

  return (
    <div className="overflow-y-auto scrollbar-thin">
      <div className="w-full flex flex-row justify-between h-14 mb-6">
        <h2 className="text-2xl font-bold text-black ml-4">Create a new draw</h2>
      </div>
      {/* Draw name */}
      <div className="m-6">
        <h3 className="text-lg font-semibold mb-4">Draw name</h3>
        <input
          type="text"
          placeholder="Enter draw name"
          className="w-96 p-3 border rounded bg-slate-300"
          value={drawName}
          onChange={(e) => setDrawName(e.target.value)}
        />
      </div>

      {/* Draw settings */}
      <div className="m-6">
        <h3 className="text-lg font-semibold mb-4">Draw settings</h3>
        <div className="space-y-4">
          {['Weekly', 'Grand'].map((type) => (
            <label key={type} className="flex items-center p-3 border rounded cursor-pointer">
              <input
                type="radio"
                name="draw-settings"
                className="form-radio text-indigo-600"
                value={type}
                checked={selectedDrawType === type}
                onChange={handleDrawTypeChange}
              />
              <span className="ml-2">{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Category type */}
      <div className="m-6">
        <h3 className="text-lg font-semibold mb-4">Category type</h3>
        {renderCategoryButtons()}
      </div>

      {/* Region selection */}
      <div className="m-6">{renderRegionButtons()}</div>
      {selectedRegionButton === 'County' && (
        <div className="m-6 flex flex-col">
          <h3 className="text-lg font-semibold mb-4">Select County</h3>
          <select
            className="w-96 p-3 border rounded bg-slate-300"
            value={selectedArea}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedArea(e.target.value)}
          >
            <option value="" disabled>
              Select a county
            </option>
            {counties.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Draw type */}
      <div className="m-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold mb-4">Draw type</h3>
          {renderDrawTypeButtons()}
        </div>
      </div>

      {/* Spin time */}
      <div className="m-6">
        <h3 className="text-lg font-semibold mb-4">Spin time /s</h3>
        <select
          className="w-96 p-3 border rounded bg-slate-300"
          value={spinTime}
          onChange={handleSpinTimeChange}
        >
          {[15, 30, 45, 60].map((time) => (
            <option key={time} value={time}>
              {time} seconds
            </option>
          ))}
        </select>
      </div>

      {/* Prize selection */}
      <div className="m-6">
        <h3 className="text-lg font-semibold mb-4">Select prize for the draw</h3>
        <select
          className="w-96 p-3 border rounded bg-slate-300 mb-6"
          value={selectedPrizeId}
          onChange={handlePrizeChange}
        >
          <option value="" disabled>
            Select a prize
          </option>
          {prizeOptions.map((prize) => (
            <option key={prize.id} value={prize.id}>
              {prize.prize_name}
            </option>
          ))}
        </select>
      </div>

      {/* Action buttons */}
      <div className="flex justify-center mt-8 space-x-6">
        <Button
          variant="contained"
          color="primary"
          onClick={handleSaveDraw}
          startIcon={<ComputerIcon />}
        >
          Save Draw
        </Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={handleStartDraw}
          startIcon={<ComputerIcon />}
        >
          Start Draw
        </Button>
      </div>
    </div>
  )
}

export default Raffles
