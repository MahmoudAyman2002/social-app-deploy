import BlackListTokens from "../DB/models/black-list-tokens.model.js";
import { userModel } from "../DB/models/user.model.js";


const validateUserToken = async (accesstoken) => {
     // verify token
            const decodedToken = verifyToken({token:accesstoken,secretkey:process.env.JWT_SECRET_KEY})
            // check if token is blacklisted
            const isTokenBlackListed = await BlackListTokens.findOne({tokenId:decodedToken.jti})
            if(isTokenBlackListed){
                return res.status(401).json({message:'this token is expired. Please Login again to generate a correct token'})
            }

            // get data from database
            const user = await userModel.findById(decodedToken._id,'-password -_v')
            if(!user){
                return res.status(401).json({message:'Please Signup'})
            }
            // add user to request
            return {...user._doc,token:{tokenId:decodedToken.jti,expiresAt:decodedToken.exp}}
}
export const authenticationMiddleware =  (socketToken = null) => {
    if(socketToken) return validateUserToken(socketToken)
    return async(req,res,next) => {
        try {
            const {accesstoken} = req.headers;
            if(!accesstoken){
                return res.status(400).json({message:'Please Login'})
            }

            // add user to request
            req.loggedInUser = await validateUserToken(accesstoken)

            next()

        } catch (error) {
            console.log(error);
            if(error.name==='TokenExpiredError'){
                return res.status(401).json({message:'This Token is Expired. Please login again to generate a correct token'})
            }
            return res.status(500).json({message:'Something Went Wrong'})
        }
    }
}

export const authorizationMiddleware = (allowedRoles) => {
    return (req,res,next) =>{
        try {
            const {role:loggedInUserRole} = req.loggedInUser

            const isRoleAllowed = allowedRoles.includes(loggedInUserRole)
            if(!isRoleAllowed){
                return res.status(401).json({message: 'Unauthorized'})
            }

            next()
        } catch (error) {
            console.log(error);
            return res.status(500).json({message:'Something Went Wrong'})
        }
    }
}