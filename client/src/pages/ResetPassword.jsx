import React, { useContext, useState, useRef } from 'react';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ResetPassword = () => {
  const { backendUrl } = useContext(AppContext);
  axios.defaults.withCredentials = true;

  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const inputRefs = useRef([]);
  const [newPassword, setNewPassword] = useState('');
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handle input focus/typing
  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').slice(0, 6);
    paste.split('').forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char;
      }
    });
  };

  // Step 1: Submit Email
  const onSubmitEmail = async (e) => {
    e.preventDefault();
    console.log('Email submit triggered:', email);
    console.log('Backend URL:', backendUrl);
    
    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    if (!backendUrl) {
      toast.error('Backend URL not configured');
      console.error('Backend URL is missing from context');
      return;
    }

    setLoading(true);
    try {
      console.log('Making API call to:', `${backendUrl}/api/auth/send-reset-otp`);
      const { data } = await axios.post(`${backendUrl}/api/auth/send-reset-otp`, { email });
      console.log('API response:', data);
      
      if (data.success) {
        toast.success(data.message);
        setIsEmailSent(true);
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Email submit error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Network error occurred';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Submit OTP
  const onSubmitOTP = async (e) => {
    e.preventDefault();
    console.log('OTP submit triggered');
    
    const otpArray = inputRefs.current.map((el) => el?.value || '');
    const enteredOtp = otpArray.join('');
    console.log('Entered OTP:', enteredOtp);
    
    if (enteredOtp.length !== 6) {
      toast.error("Please enter the full 6-digit OTP");
      return;
    }
    
    setOtp(enteredOtp);
    setIsOtpSubmitted(true);
    toast.success('OTP verified! Please enter your new password.');
  };

  // Step 3: Submit New Password
  const onSubmitNewpassword = async (e) => {
    e.preventDefault();
    console.log('New password submit triggered');
    
    if (!newPassword.trim()) {
      toast.error('Please enter a new password');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      console.log('Making reset password API call');
      const { data } = await axios.post(`${backendUrl}/api/auth/reset-password`, {
        email,
        otp,
        newPassword,
      });

      console.log('Reset password response:', data);
      
      if (data.success) {
        toast.success(data.message);
        navigate('/login');
      } else {
        toast.error(data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Network error occurred';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-purple-400">
      <img
        onClick={() => navigate('/')}
        className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
        src={assets.logo}
        alt=""
      />

      {/* Step 1: Email input form */}
      {!isEmailSent && (
        <form onSubmit={onSubmitEmail} className="bg-slate-900 p-8 rounded-lg w-96 text-sm shadow-lg">
          <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset Password</h1>
          <p className="text-center mb-6 text-indigo-300">Enter your registered email address</p>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img className="w-3 h-3" src={assets.mail_icon} alt="" />
            <input
              type="email"
              placeholder="Email id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent outline-none text-white flex-1"
              required
              disabled={loading}
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending...' : 'Submit'}
          </button>
        </form>
      )}

      {/* Step 2: OTP input form */}
      {isEmailSent && !isOtpSubmitted && (
        <form onSubmit={onSubmitOTP} className="bg-slate-900 p-8 rounded-lg w-96 text-sm shadow-lg">
          <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset password OTP</h1>
          <p className="text-center mb-6 text-indigo-300">Enter the 6-digit code sent to your email id.</p>
          <div onPaste={handlePaste} className="flex justify-between mb-8">
            {Array(6)
              .fill(0)
              .map((_, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength="1"
                  onInput={(e) => handleInput(e, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md"
                  required
                />
              ))}
          </div>
          <button 
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full"
          >
            Verify OTP
          </button>
        </form>
      )}

      {/* Step 3: New Password input form */}
      {isEmailSent && isOtpSubmitted && (
        <form onSubmit={onSubmitNewpassword} className="bg-slate-900 p-8 rounded-lg w-96 text-sm shadow-lg">
          <h1 className="text-white text-2xl font-semibold text-center mb-4">New Password</h1>
          <p className="text-center mb-6 text-indigo-300">Enter the new password below</p>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img className="w-3 h-3" src={assets.lock_icon} alt="" />
            <input
              type="password"
              placeholder="Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="bg-transparent outline-none text-white flex-1"
              required
              disabled={loading}
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default ResetPassword;