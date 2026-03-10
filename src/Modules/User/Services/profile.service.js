import { cloudinary } from "../../../Config/cloudinary.config.js"
import { friendsModel } from "../../../DB/models/freinds.model.js"
import { requestsModel } from "../../../DB/models/requests.model.js"
import { userModel } from "../../../DB/models/user.model.js"


export const uploadProfilePicture = async(req,res) => {
    const {_id} = req.loggedInUser
    const {file} = req
    if(!file){
        return res.status(400).json({message:'No File Uploaded'})
    }

    const url = `${req.protocol}://${req.headers.host}/${file.path}`

    const user = await userModel.findByIdAndUpdate(_id , {profilePicture:url} , {new:true})

    res.status(200).json({message:'Profile Picture Uploaded Successfully' , user})
}

export const uploadCoverPicture = async (req,res) => {
    const{_id} = req.loggedInUser
    const{files} = req
    if(!files?.length){
        return res.status(400).json({message:'No File Uploaded'})
    }

    const Images = files.map(file => `${req.protocol}://${req.headers.host}/${file.path}`)

    const user = await userModel.findByIdAndUpdate(_id , {coverPictures:Images} , {new:true})

    res.status(200).json({message:'Cover Picture Uploaded Successfully' , user})
}

export const uploadPictureCloud = async (req,res) => {
    const {_id} = req.loggedInUser
    const {file} = req
    if(!file){
        return res.status(400).json({message:'No File Uploaded'})
    }

    const {secure_url,public_id} = await cloudinary().uploader.upload(file.path,{
        folder:`${process.env.CLOUDINARY_FOLDER}/Users/Profile`
    })

    const user = await userModel.findByIdAndUpdate(_id , {profilePicture:{secure_url,public_id}} , {new:true})

    res.status(200).json({message:'Profile picture uploaded Successfully' , user})
}


export const uploadCoverPictureCloud = async(req,res) => {
    const{_id} = req.loggedInUser
    const{files} = req
    if(!files?.length){
        return res.status(400).json({message:'No File Uploaded'})
    }

    // for of 
    const Images = []
    for (const file of files) {
        const {secure_url,public_id} = await cloudinary().uploader.upload(file.path,{
        folder:`${process.env.CLOUDINARY_FOLDER}/Users/Covers`
    })
    Images.push({secure_url,public_id})
    }

    const user = await userModel.findByIdAndUpdate(_id,{coverPictures:Images},{new:true})

    res.status(200).json({message:'Cover Picture Uploaded Successfully' , user})
}

export const deleteAccount = async (req,res) => {
    const{_id} = req.loggedInUser

    // // delete user from database
    const deletedUser = await userModel.findByIdAndDelete(_id)

    // // delete user profile picture from cloudinary
    //const profilePublicId = deletedUser.profilePicture.public_id
    // const coversPublicIds = deletedUser.coverPictures.map(c => c.public_id)

    // // delete one resource by public_id
    //const data = await cloudinary().uploader.destroy(profilePublicId)

    // // delete multiple resources by public_ids
    // const bulk = await cloudinary().api.delete_resources(coversPublicIds)

    const resources = await cloudinary().delete_resources_by_prefix(`${process.env.CLOUDINARY_FOLDER}/Users/Profile`)
    const folder = await cloudinary().api.delete_folder(`${process.env.CLOUDINARY_FOLDER}/Users/Profile`)

    res.status(200).json({message:'Account Deleted Successfully'})
}


export const updateProfileInfo = async (req,res) => {
    const {_id} = req.loggedInUser
    const {username,email , phone , gender , DOB} = req.body

    const user = new userModel({
        _id,
        username,
        email,
        phone,
        gender,
        DOB
    })
    await user.updateOne()

    res.status(200).json({message:'Personal info updated Successfully' , user})
}

export const getProfile = async (req,res) => {
    const {_id} = req.loggedInUser
    const user = await userModel.findById(_id)
    res.status(200).json({message:'Profile Retrieved Successfully' , user})
}

//Send Friend Request
export const sendFriendRequestService = async(req,res) => {
    const {_id} = req.loggedInUser
    const {requestToId} = req.params

    // check userId
    const user = await userModel.findById(requestToId)
    if(!user){
        return res.status(404).json({message:'User Not Found'})
    }

    // check if already sent request 
    let request = null
    const requestExists = await requestsModel.findOne({requestedBy:_id})
    if(requestExists){
        const isRequestExists = requestExists.pendings.includes(requestToId)
        if(isRequestExists){
            return res.status(400).json({message:'Request already Sent'})
        }

        requestExists.pendings.push(requestToId)
        request = await requestExists.save()

    }else{
        const newRequest = new requestsModel({
            requestedBy:_id,
            pendings:[requestToId]
        })
        request = await newRequest.save()
    }

    return res.status(200).json({message:'Friend request sent Successfully' , request})
}


export const acceptFriendRequestService = async (req,res) => {
    const {_id} = req.loggedInUser
    const{requestFromId} = req.params


    const request = await requestsModel.findOneAndUpdate(
        {requestedBy:requestFromId , pendings:{$in:{_id}}},
        {
            $pull:{pendings:_id}
        }
    )

    if(!request){
        return res.status(404).json({message:'Request Not Found '})
    }

// check if already sent request 
    let friend = null
    const hasFriend = await friendsModel.findOne({userId:_id})
    if(hasFriend){
        const isRequestExists = hasFriend.friends.includes(requestFromId)
        if(isRequestExists){
            return res.status(400).json({message:'Friend already Exist'})
        }

        hasFriend.friends.push(requestFromId)
        friend = await hasFriend.save()

    }else{
        const newFriend= new friendsModel({
            userId:_id,
            friends:[requestFromId]
        })
        friend = await newFriend.save()
    }

    return res.status(200).json({message:'Friend Request Accepted SuccessFully' , friend})
}

export const listFriendService =async (req,res) => {
    const {_id} = req.loggedInUser

    const friends = await friendsModel.findOne({userId:_id})
    .populate([
        {
            path:'friends',
            select:'username'
        }
    ]).select('friends')
    
    return res.status(200).json({message:'Friends list fetched SuccessFully' , friends})
}