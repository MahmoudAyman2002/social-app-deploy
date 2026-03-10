import { compareSync, hashSync } from "bcrypt";
import { userModel } from "../../../DB/models/user.model.js";
import { Encryption } from "../../../Utils/crypto.utils.js";
import { EmailEvent } from "../../../Services/send-email.service.js";
import { generateToken } from "../../../Utils/token.utils.js";
import { OAuth2Client } from "google-auth-library";
import{v4 as uuidv4} from 'uuid'
import { providersEnum } from "../../../Constants/constant.js";


export const signUpService = async (req, res) => {
  const { username, email, password, phone, gender, DOB, privateAccount } =
    req.body;

  const isEmailExists = await userModel.findOne({ email });
  if (isEmailExists) {
    return res.status(400).json({ message: "Email Already Exist" });
  }

  // hash password
  //const hashedPassword = hashSync(password, +process.env.SALT_ROUNDS);

  // encrypt phone
  // const encryptedPhone = await Encryption({
  //   value: phone,
  //   secretKey: process.env.ENCRYPTION_SECRET_KEY,
  // });

  // isPublic
  const isPublic = privateAccount ? false : true;

  // confirmation

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = hashSync(otp, +process.env.SALT_ROUNDS);

  // send email

  EmailEvent.emit("sendEmail", {
    subject: "Confirm your email",
    html: `<h1>${otp}</h1>`,
    email,
  });

  // create user

  const user = new userModel({
    username,
    email,
    password,
    phone,
    isPublic,
    confirmOtp: hashedOtp,
    gender,
    DOB,
  });

  await user.save();

  res.status(201).json({ message: "User Created Successfully" });
};


export const confirmEmailService = async (req, res) => {
    const{email,otp } = req.body;

    const user = await userModel.findOne({email,isVerified:false , confirmOtp:{$exists:true}})
    if(!user){
        return res.status(404).json({message:'User not found'})
    }

    const isOtpValid = compareSync(otp,user.confirmOtp)
    if(!isOtpValid){
        return res.status(400).json({message:'Invalid OTP'})
    }

    await userModel.findByIdAndUpdate(user._id,{isVerified:true , $unset:{confirmOtp:""}})
    res.status(200).json({message:'Email confirmed Successfully'})

}

export const signInService = async (req,res) => {
  const {email , password} = req.body;

  const user = await userModel.findOne({email})
  if(!user){
    return res.status(400).json({message:'User Not Found'})
  }

  const isPasswordValid = compareSync(password,user.password)
  if(!isPasswordValid){
    return res.status(400).json({message:'Invalid Password'})
  }

  const accesstoken = generateToken({
    publicClaims:{_id:user._id},
    registeredClaims:{expiresIn:process.env.ACCESS_TOKEN_EXPIRATION_TIME, jwtId:uuidv4()},
    secretKey:process.env.JWT_SECRET_KEY
  })

    const refreshtoken = generateToken({
    publicClaims:{_id:user._id},
    registeredClaims:{expiresIn:process.env.REFRESH_TOKEN_EXPIRATION_TIME, jwtId:uuidv4()},
    secretKey:process.env.JWT_SECRET_KEY_REFRESH
  })

  res.status(200).json({message:'User logged in Successfully' , accesstoken,refreshtoken})
}


// OAuth2.0 => GOOGLE,FACEBOOK

export const gmailLoginService = async(req,res) => {

  const {idToken} = req.body
  const client = new OAuth2Client();

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.CLIENT_ID, 
  });
  const payload = ticket.getPayload();
  const {email_verified , email} = payload
  if(!email_verified){
    return res.status(400).json({message:'Invalid gmail credentials'})
  }

  const user = await userModel.findOne({email,provider:providersEnum.GOOGLE})
  if(!user){
    return res.status(400).json({message:'User Not Found'})
  }

    const accesstoken = generateToken({
    publicClaims:{_id:user._id},
    registeredClaims:{expiresIn:process.env.ACCESS_TOKEN_EXPIRATION_TIME, jwtId:uuidv4()},
    secretKey:process.env.JWT_SECRET_KEY
  })

    const refreshtoken = generateToken({
    publicClaims:{_id:user._id},
    registeredClaims:{expiresIn:process.env.REFRESH_TOKEN_EXPIRATION_TIME, jwtId:uuidv4()},
    secretKey:process.env.JWT_SECRET_KEY_REFRESH
  })

  res.status(200).json({message:'User logged in Successfully' , tokens:{accesstoken,refreshtoken}})
}


export const gmailRegisterService = async(req,res) => {
    const {idToken} = req.body
    const client = new OAuth2Client();

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.CLIENT_ID, 
  });
  const payload = ticket.getPayload();
  const {email_verified , email , name} = payload
  if(!email_verified){
    return res.status(400).json({message:'Invalid gmail credentials'})
  }

  const isEmailExists = await userModel.findOne({email})
  if(isEmailExists){
    return res.status(400).json({message:'User already exists'})
}


  // create user 
  const user = new userModel({
    username:name,
    email,
    provider:providersEnum.GOOGLE,
    isVerified:true,
    password:hashSync(uuidv4(),+process.env.SALT_ROUNDS)
  })

  await user.save()

  res.status(200).json({message:'User registered Successfully'})
}