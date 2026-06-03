import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Home = () => {

  const {logoutUser,user} = AppData();
  const navigate = useNavigate();
  return (
    <div className='flex flex-col items-center justify-center h-screen gap-4'>
      <h1 className='text-3xl font-bold'>Welcome to the Home Page</h1>
      <button onClick={() => {
        logoutUser();
        navigate('/login');
      }} className='px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition'>Logout</button>

      {
        user &&  user.role === 'admin' && (
          <Link className='px-4 py-2 bg-purple-500 text-white rounded hover:bg-blue-600 transition' onClick={() => navigate('/admin')}>Go to Admin Dashboard</Link>
        )
      }
    </div>
    
  )
}

export default Home