import React,{use, useState} from 'react'
import Loading from '../Loading';

const Verify = () => {
  const[successMessage , setSuccessMessage] = useState('');
  const[errorMessage , setErrorMessage] = useState('');

  const params= useParams();

  const[loading , setLoading] = useState(true);

  async function verifyUser(){
    try {
      const{data} =  await axios.post(`${serverUrl}/api/v1/verify-email`,{token:params.token});
      setSuccessMessage(data.message);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Verification failed. Please try again.');
    }
    finally{
      setLoading(false);
    }

  }
  return 
  <>
  {loading ? (
    <Loading />
  ) : successMessage ? (
    <div className="min-h-screen flex items-center justify-center p-6 bg-green-50">
      <div className="max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-gray-700">Account Verified!</h1>
        <p className="mt-4 text-sm text-gray-500">{successMessage}</p>
      </div>
    </div>
  ) : errorMessage ? (
    <div className="min-h-screen flex items-center justify-center p-6 bg-red-50">
      <div className="max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-gray-700">Verification Failed</h1>
        <p className="mt-4 text-sm text-gray-500">{errorMessage}</p>
      </div>
    </div>
  ) : null}     
  </>
  
};

export default Verify