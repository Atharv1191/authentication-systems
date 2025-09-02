// 

// const getUserData = async (req,res)=>{
//     try {
//         const {userId} = req.body;
//         const user = await userModel.findById(userId);
//         if(!user){
//             return res.status(404).json({message:'User not found'});
//         }
//         res.json({
//             success:true,
//             userData:{
//                 name:user.name,
//                 isAccountVerified:user.isAccountVerified

//             }
//         })
//     } catch (error) {
//         console.log(error);
//        return res.status(500).json({message:'Internal Server Error'});
        
//     }
// }
// module.exports = getUserData;



const jwt = require('jsonwebtoken'); // Add this import
const userModel = require('../models/userModel.js');
const getUserData = async (req, res) => {
    try {
        // Get token from cookie or Authorization header
        let token = req.cookies?.token;
        if (!token && req.headers.authorization) {
            token = req.headers.authorization.split(' ')[1];
        }
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }
        
        // Verify token and extract userId
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;
        
        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false, // Make this consistent
                message: 'User not found'
            });
        }
        
        res.json({
            success: true,
            userData: {
                name: user.name,
                email: user.email, // Add email too
                isAccountVerified: user.isAccountVerified
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false, // Make this consistent
            message: 'Internal Server Error'
        });
    }
};

module.exports = getUserData;