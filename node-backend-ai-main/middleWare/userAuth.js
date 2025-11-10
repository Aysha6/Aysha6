import jwt from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
    const { token } = req.cookies;

    if (!token) {
        return res.json({ success: false, message: "Not authorized, login again!" });
    }

    try {
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
        console.log(tokenDecode);

        req.user = { id: tokenDecode.id }; // Attach userId to req.user for better practice
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: "Session expired, login again!" });
        }
        return res.json({ success: false, message: "Invalid token!" });
    }
};

export default userAuth;
