import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import { sendEmail } from '../helper/sendMail.js';

export const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.json({ success: false, message: 'Invalid field!' })
    }

    try {

        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            return res.json({ success: false, message: 'User is already exist!' })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new userModel({ name, email, password: hashedPassword });

        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        // mail
        await sendEmail(email, "Welcome to our project!", "I am prasanth!")

        return res.json({ success: true, message: "User created successfully!" })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({ success: false, message: 'Invalid field!' })
    }

    try {

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "No user found!" })
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid password!' })
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({ success: true, message: "User login successfully!" })


    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

export const logout = async (req, res) => {
    try {

        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({ success: true, message: 'Logged out!' });

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

export const sendVerifyotp = async (req, res) => {
    try {
        const { id: userId } = req.user; // Access userId from req.user set by middleware
        console.log(userId);

        const user = await userModel.findById(userId); // Use findById for better clarity

        if (!user) {
            return res.json({ success: false, message: "No user found!" });
        }

        if (user.isAccountVerified) {
            return res.json({ success: false, message: "Account already verified!" });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));

        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 15 * 60 * 1000; // 15 minutes expiry time

        await user.save();

        await sendEmail(
            user.email,
            "Account Verification OTP",
            `Your OTP is ${otp}. Verify your account using this OTP.`
        );

        return res.json({ success: true, message: "Verification OTP sent successfully!" });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

export const verifyEmail = async (req, res) => {
    try {
        const { otp } = req.body;
        const { id: userId } = req.user
        console.log(req.body);

        if (!userId || !otp) {
            return res.json({ success: false, message: "User ID and OTP are required!" });
        }

        const user = await userModel.findById(userId);

        if (!user) {
            return res.json({ success: false, message: "User not found!" });
        }

        if (user.verifyOtp !== otp) {
            return res.json({ success: false, message: "Invalid OTP!" });
        }

        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: "OTP has expired!" });
        }

        // Mark account as verified
        user.isAccountVerified = true;
        user.verifyOtp = ''; // Clear OTP
        user.verifyOtpExpireAt = null; // Clear OTP expiry

        await user.save();

        return res.json({ success: true, message: "Account verified successfully!" });
    } catch (error) {
        console.error(error);
        return res.json({ success: false, message: error.message });
    }
};

export const isAuthenticated = async (req, res) => {
    try {
        return res.json({ success: true })
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

export const sendResetOtp = async (req, res) => {
    try {

        const { email } = req.body;

        if (!email) {
            return res.json({ success: false, message: "Email required" });
        }

        const user = await userModel.findOne({ email }); // Use findById for better clarity

        if (!user) {
            return res.json({ success: false, message: "No user found!" });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));

        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000; // 15 minutes expiry time

        await user.save();

        await sendEmail(
            user.email,
            "Password reset OTP",
            `Password reset otp ${otp}.`
        );

        return res.json({ success: true, message: "OTP sent successfully!" });

    } catch (error) {
        console.log(error);

        return res.json({ success: false, message: error.message });
    }
}

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.json({ success: false, message: 'Invalid field!' });
    }
    try {
        const user = await userModel.findOne({email});

        if (!user) {
            return res.json({ success: false, message: "No user found!" });
        }

        if(user.resetOtp == "" || user.resetOtp !== otp){
            return res.json({ success: false, message: "Invalid OTP!" });
        }

        if(user.resetOtpExpireAt < Date.now()){
            return res.json({ success: false, message: "Invalid Expired!" });
        }

        const hashedPassword = await bcrypt.hash(newPassword,10);

        user.password = hashedPassword;
        user.resetOtp = "";
        user.resetOtpExpireAt = 0;

        await user.save();

        return res.json({ success: false, message: "Password reset successfully!" });        
        

    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: error.message });        
    }
}