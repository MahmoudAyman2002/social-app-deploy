import { postModel } from "../../../DB/models/post.model.js"
import { nanoid } from "nanoid"
import { cloudinary } from "../../../Config/cloudinary.config.js"
import { pagination } from "../../../Utils/pagination.utils.js"
import { populate } from "dotenv"

export const addPostService = async(req,res) => {
    const{_id:ownerId} = req.loggedInUser
    const {title,description,tags,allowedComments} = req.body


        const postObject = {
        title,
        description,
        ownerId,
        tags,
        allowedComments,
    }

    // images
    if(req.files?.length){
        const folderId = nanoid(4)
        let images = {
            URLS:[],
            folderId
        }
        for (const file of req.files) {
            const{secure_url,public_id} = await cloudinary().uploader.upload(file.path,{
                folder:`${process.env.CLOUDINARY_FOLDER}/Posts/${folderId}`
            })
            images.URLS.push({secure_url,public_id})
        }

        postObject.images = images
    }

    const post = await postModel.create(postObject)
    res.status(200).json({message:'Post Created Successfully' , post})

}

export const listPosts = async (req,res) => {
    const {page,limit} = req.query
    //const {skip,limit:calculatedLimit} = pagination(page,limit)

    // const posts = await postModel.find().limit(calculatedLimit).skip(skip).sort({createdAt:-1})
    // const allPosts = await postModel.countDocuments({allowedComments:true})
    
    const posts = await postModel.paginate(
        {},
        {
            limit,
            page,
            sort:{createdAt:-1},
            populate:[
                {
                    path:"ownerId",
                    select:"username phone"
                },
            ],
            customLabels:{
                totalDocs:'totalPosts',
                docs:'posts',
                limit:'documentPerPage',
                page:'currentPage'
            }
        }
    )
    return res.status(200).json({ message:'Posts Fetched Successfully' , posts })
}


/**
 * mongoDB hosted
 * package.json
 * github
 * host
 */