import userModel from "../models/userModel.js";

export const getUserData = async (req, res) => {
    try {

        const { id: userId } = req.user
        
        console.log(userId);
        

        let user = await userModel.findById(userId);

        if (!user) {
            return res.json({ success: false, message: "No user found!" });
        }

        return res.json({
            success: true, userData: {
                name: user.name,
                userId: user._id,
                isAccountVerified: user.isAccountVerified
            },
            message: "Get user!"
        })


    } catch (error) {
        return res.json({ success: false, message: error.message });

    }
}