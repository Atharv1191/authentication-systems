// import React, { useContext } from 'react';
// import { assets } from '../assets/assets';
// import { useNavigate } from 'react-router-dom';
// import { AppContext } from '../context/AppContext';
// import axios from 'axios';
// import { toast } from 'react-toastify';

// const Navbar = () => {
//     const navigate = useNavigate()
//     const {userData,backendUrl,setUserData,setIsLoggedIn} = useContext(AppContext)
//     const sendVerificationOtp = async()=>{
//         try {
//             axios.defaults.withCredentials =true;
//             const {data} = await axios.post(backendUrl +'/api/auth/send-verify-otp')
//             if(data.success){
//               navigate('/verify-email')  
//               toast.success(data.message)
//             }else{
//                 toast.error(data.message)
//             }
//         } catch (error) {
//             toast.error(error.message)
            
//         }
//     }
//     const logout = async()=>{
//         try {
//             axios.defaults.withCredentials =true
//             const {data} = await axios.post(backendUrl +'/api/auth/logout')
//             data.success && setIsLoggedIn(false)
//             data.success && setUserData(false)
//             navigate('/')
//         } catch (error) {
            
//         }
//     }
//   return (
//     <div className="w-full flex justify-between items-center p-4 sm:p-6 sm:px-24  fixed top-0 z-50">
//       {/* Logo */}
//       <img src={assets.logo} alt="Logo" className="w-28 sm:w-32" />
//       {userData ?
//       <div className='w-8 h-8 flex justify-center items-center rounded-full bg-black text-white relative group'> 
//         {userData.name[0].toUpperCase()}
//         <div className='absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-10'>
//             <ul className='list-none m-0 bg-gray-100 text-sm'>
//                 {!userData.isAccountVerified &&<li onClick={sendVerificationOtp} className='py-1 px-2 hover:bg-gray-200'>Verify Email</li>}
                
//                 <li onClick={logout} className='py-1 px-2 pr-10 hover:bg-gray-200 cursor-pointer' >Logout</li>
//             </ul>

//         </div>
//       </div>:<button onClick={()=>navigate('/login')} className="flex items-center gap-2 border border-gray-300 rounded-full px-4 py-2 text-gray-800 hover:bg-gray-100 transition duration-200">
//       Login
//       <img src={assets.arrow_icon} alt="Arrow Icon" className="w-4 h-4" />
//     </button>}

    
      
//     </div>
//   );
// };

// export default Navbar;
import React, { useContext } from 'react';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Navbar = () => {
  const navigate = useNavigate();
  const { userData, backendUrl, setUserData, setIsLoggedIn } = useContext(AppContext);

  // Function to send verification OTP
  const sendVerificationOtp = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(`${backendUrl}/api/auth/send-verify-otp`);

      if (data.success) {
        navigate('/verify-email');
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send verification OTP.');
    }
  };

  // Function to log out
  const logout = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(`${backendUrl}/api/auth/logout`);

      if (data.success) {
        setIsLoggedIn(false);
        setUserData(null);
        navigate('/');
        toast.success('Logged out successfully.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to log out.');
    }
  };

  return (
    <div className="w-full flex justify-between items-center p-4 sm:p-6 sm:px-24 fixed top-0 z-50">
      {/* Logo */}
      <img src={assets.logo} alt="Logo" className="w-28 sm:w-32" />

      {userData ? (
        <div className="w-8 h-8 flex justify-center items-center rounded-full bg-black text-white relative group">
          {/* User Initial */}
          {userData?.name?.[0]?.toUpperCase() || 'U'}

          {/* Dropdown */}
          <div className="absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-10">
            <ul className="list-none m-0 bg-gray-100 text-sm">
              {!userData?.isAccountVerified && (
                <li
                  onClick={sendVerificationOtp}
                  className="py-1 px-2 hover:bg-gray-200 cursor-pointer"
                >
                  Verify Email
                </li>
              )}
              <li
                onClick={logout}
                className="py-1 px-2 pr-10 hover:bg-gray-200 cursor-pointer"
              >
                Logout
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <button
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 border border-gray-300 rounded-full px-4 py-2 text-gray-800 hover:bg-gray-100 transition duration-200"
        >
          Login
          <img src={assets.arrow_icon} alt="Arrow Icon" className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default Navbar;

