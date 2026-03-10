import jwt from 'jsonwebtoken'

// generate jwt token 
export const generateToken = ({
    publicClaims,
    registeredClaims,
    secretKey=process.env.JWT_SECRET_KEY
})=>{
    return jwt.sign(publicClaims,secretKey,registeredClaims)
}

// verify jwt token
export const verifyToken = ({token,secretKey=process.env.JWT_SECRET_KEY}) =>{
    return jwt.verify(token,secretKey)
}