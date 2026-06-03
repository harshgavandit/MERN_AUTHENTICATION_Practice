import React, { useEffect } from 'react'
import api from '../apiInterceptor';

const Dashboard = () => {
  const [content, setContent] = React.useState('');
  async function fetchAdminData() {
    try {
      const { data } = await api.get(`/api/v1/admin`, {
        withCredentials: true
      });
      setContent(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch admin data. Please try again.');
    }
  }
  useEffect(() => {
    fetchAdminData();
  }, []);
  return 
  <>
  {content && <div>{content}</div>};
  </>
};

export default Dashboard;