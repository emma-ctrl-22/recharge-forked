import { UpcomingRaffles, ResultsTable }from '../components'
// import MoMo from '../assets/Momo.png'


const Dashboard = ():JSX.Element => {
  return (
    <div >
      <div className='w-full flex flex-row justify-between  h-14'>
        <h2 className="text-2xl font-bold text-black ml-8 mt-3">Dashboard</h2>

      </div>
      <UpcomingRaffles />
      <ResultsTable/>
    </div>
  )
}

export default Dashboard
