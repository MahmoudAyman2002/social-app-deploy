import mongoose from "mongoose";
import { Reacts } from "../../Constants/constant.js";


const reactSchema = new mongoose.Schema({
    reactOnId:{type:mongoose.Schema.Types.ObjectId,refPath:'onModel',required:true},
    onModel:{
        type:String,
        enum:['Post','Comment']
    },
    ownerId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    reactType:{
        type:String,
        enum:Object.values(Reacts)
    }
},{timestamps:true})

const reactModel = mongoose.models.React || mongoose.model('React',reactSchema)

export{reactModel}