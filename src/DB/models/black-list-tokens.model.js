import mongoose from "mongoose";


const blackListTokenSchema = new mongoose.Schema({
    tokenId:{type:String,required:true,unique:true},
    expiryDate:{type:String,required:true},
},{timestamps:true})


const BlackListTokens = mongoose.model.BlackListTokens||mongoose.model('BlackListTokens',blackListTokenSchema)
export default BlackListTokens