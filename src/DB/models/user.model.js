import mongoose from "mongoose";
import { genderEnum, providersEnum, systemRoles } from "../../Constants/constant.js";
import { hashSync } from "bcrypt";
import { Decryption, Encryption } from "../../Utils/crypto.utils.js";


const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:[true,'Username is required'],
        minLength:[3,'Username must be at least 3 characters long'],
        maxLength:[20,'Username must be at most 20 characters long ']
    },
    email:{
        type:String,
        required:[true,'Email is required'],
        unique:[true,'Email is already taken']
    },
    password:{
        type:String,
        required:[true,'Password is required'],
    },
    phone:String,
    isDeactived:{
        type:Boolean,
        default:false
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    profilePicture:{
        secure_url:String,
        public_id:String
    },
    coverPictures:[{
        secure_url:String,
        public_id:String
    }],
    confirmOtp:String,
    forgetOtp:String,
    role:{
        type:String,
        default:systemRoles.USER,
        enum:Object.values(systemRoles)
    },
    isPublic:{
        type:Boolean,
        default:true
    },
    DOB:Date,
    gender:{
        type:String,
        enum:Object.values(genderEnum),
        default:genderEnum.NOT_SPECIFIED
    },
    provider:{
        type:String,
        default:providersEnum.SYSTEM,
        enum:Object.values(providersEnum)
    }

},{
    timestamps:true
})

//============================== Document middleware =========================
userSchema.post('save' , async function(){
    //console.log('Document Middleware',this);
    const changes = this.getChanges()['$set']
    if(changes.password)this.password = hashSync(this.password,+process.env.SALT_ROUNDS)
    if(changes.phone)this.phone = await Encryption({value:this.phone ,secretKey: process.env.ENCRYPTION_SECRET_KEY})
})


userSchema.pre(['updateOne','deleteOne'], {document:true , query:false} , async function (){
    console.log('Document Middleware Before Updating',this);
})


//============================== Query middleware =========================

userSchema.post('findOne' , async function (doc){
    doc.phone = await Decryption({value:doc.phone,secretKey: process.env.ENCRYPTION_SECRET_KEY})
})


const userModel = mongoose.models.User || mongoose.model('User',userSchema)

export {userModel}