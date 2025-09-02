const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const transporter = require('../config/nodemailer');

// Import your email transporter

const { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE } = require("../config/EmailTemplate");

// Utility to generate JWT
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Utility to send email
const sendEmail = async (email, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject: subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Failed to send email');
  }
};

// ---------------- REGISTER ----------------
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    const token = generateToken(newUser._id);
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: { id: newUser._id, name: newUser.name, email: newUser.email },
    });
  } catch (error) {
    console.error("Register Error:", error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ---------------- LOGIN ----------------
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
    });

    res.json({
      success: true,
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ---------------- LOGOUT ----------------
const logout = (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out successfully" });
};

// ---------------- SEND VERIFY OTP ----------------
const sendVerifyOtp = async (req, res) => {
  try {
    const userId = req.user.id; // ✅ from userAuth middleware
    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.isAccountVerified) {
      return res.status(400).json({ success: false, message: "Account already verified" });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    await user.save();

    // Send verification email
    const emailHtml = EMAIL_VERIFY_TEMPLATE
      .replace('{{email}}', user.email)
      .replace('{{otp}}', otp);

    await sendEmail(user.email, 'Verify Your Email - QuickCart', emailHtml);

    res.json({ success: true, message: "Verification OTP sent to your email" });
  } catch (error) {
    console.error("Send Verify OTP Error:", error.message);
    res.status(500).json({ success: false, message: "Failed to send verification email" });
  }
};

// ---------------- VERIFY EMAIL ----------------
const verifyEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ success: false, message: "OTP is required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.isAccountVerified) {
      return res.status(400).json({ success: false, message: "Account already verified" });
    }

    if (user.verifyOtp !== otp || user.verifyOtpExpireAt < Date.now()) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    user.isAccountVerified = true;
    user.verifyOtp = undefined;
    user.verifyOtpExpireAt = undefined;
    await user.save();

    res.json({ success: true, message: "Email verified successfully" });
  } catch (error) {
    console.error("Verify Email Error:", error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ---------------- IS AUTH ----------------
const isAuthenticated = (req, res) => {
  res.json({ success: true, user: { id: req.user.id } });
};

// ---------------- SEND RESET OTP ----------------
const sendResetOtp = async (req, res) => {
  try {
    const { email } = req.body;

    console.log('Send Reset OTP request for email:', email);

    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(404).json({ success: false, message: "User not found with this email" });
    }

    // Generate OTP for password reset
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expireTime = Date.now() + 15 * 60 * 1000; // 15 minutes (matches template)
    
    user.resetOtp = otp;
    user.resetOtpExpireAt = expireTime;
    await user.save();

    console.log('Reset OTP generated:', {
      email: user.email,
      otp: otp, // Remove this in production for security
      expireTime: new Date(expireTime)
    });

    // Send password reset email
    const emailHtml = PASSWORD_RESET_TEMPLATE
      .replace('{{email}}', user.email)
      .replace('{{otp}}', otp);

    await sendEmail(user.email, 'Password Reset OTP - QuickCart', emailHtml);

    res.json({ 
      success: true, 
      message: "Password reset OTP sent to your email" 
    });
  } catch (error) {
    console.error("Send Reset OTP Error:", error);
    res.status(500).json({ success: false, message: "Failed to send reset OTP email" });
  }
};

// ---------------- RESET PASSWORD ----------------
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Log incoming data for debugging
    console.log('Reset Password Request:', { 
      email, 
      otp: otp ? `${otp.substring(0, 2)}****` : 'undefined',
      newPasswordLength: newPassword ? newPassword.length : 0 
    });

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: "Email, OTP, and new password are required" 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: "Password must be at least 6 characters long" 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Debug OTP comparison
    console.log('OTP Comparison:', {
      receivedOTP: otp,
      storedOTP: user.resetOtp,
      otpMatch: user.resetOtp === otp,
      otpExpireTime: new Date(user.resetOtpExpireAt),
      currentTime: new Date(),
      isExpired: user.resetOtpExpireAt < Date.now(),
      timeRemaining: user.resetOtpExpireAt - Date.now()
    });

    // Check if OTP exists
    if (!user.resetOtp || !user.resetOtpExpireAt) {
      console.log('No OTP found for user');
      return res.status(400).json({ 
        success: false, 
        message: "No password reset request found. Please request a new OTP." 
      });
    }

    // Check if OTP is expired first
    if (user.resetOtpExpireAt < Date.now()) {
      console.log('OTP expired');
      return res.status(400).json({ 
        success: false, 
        message: "OTP has expired. Please request a new one." 
      });
    }

    // Check if OTP matches (convert both to strings and trim whitespace)
    const receivedOtp = otp.toString().trim();
    const storedOtp = user.resetOtp.toString().trim();
    
    if (storedOtp !== receivedOtp) {
      console.log('OTP mismatch:', { received: receivedOtp, stored: storedOtp });
      return res.status(400).json({ 
        success: false, 
        message: "Invalid OTP. Please check and try again." 
      });
    }

    console.log('OTP validation successful, updating password...');

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password and clear reset OTP fields
    user.password = hashedPassword;
    user.resetOtp = undefined;
    user.resetOtpExpireAt = undefined;
    await user.save();

    console.log('Password updated successfully for user:', email);

    res.json({ 
      success: true, 
      message: "Password reset successfully. You can now login with your new password." 
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

module.exports = {
  register,
  login,
  logout,
  sendVerifyOtp,
  verifyEmail,
  isAuthenticated,
  sendResetOtp,
  resetPassword,
};