import { commentModel } from "../../../DB/models/comment.model.js"
import { postModel } from "../../../DB/models/post.model.js"
import { userModel } from "../../../DB/models/user.model.js"
import { nanoid } from "nanoid"
import { cloudinary } from "../../../Config/cloudinary.config.js"

export const addCommentService = async (req,res) => {
    const {_id:ownerId} = req.loggedInUser
    const {content , tags , onModel} = req.body
    const {commentOnId} = req.params

    const commentObject = {
        content,
        ownerId,
        tags
    }

        if(onModel == 'Post') {
            const post = await postModel.findOne({_id:commentOnId , allowedComments:true})
        
        if(!post){
            return res.status(400).json({message:'Post Not Found or comments are not allowed on this post'})
            }

        }else if(onModel== 'Comment'){
            const comment = await commentModel.findById(commentOnId)
            if(!comment){
                return res.status(400).json({message:'Comment Not Found'})
            }
        }
            commentObject.commentOnId = commentOnId
            commentObject.onModel = onModel

                // images
                if(req.files?.length){
                    const folderId = nanoid(4)
                    let images = {
                        URLS:[],
                        folderId
                    }
                    for (const file of files) {
                        const{secure_url,public_id} = await cloudinary().uploader.upload(file.path,{
                            folder:`${process.env.CLOUDINARY_FOLDER}/Posts/${folderId}`
                        })
                        images.URLS.push({secure_url,public_id})
                    }
            
                    commentObject.images = images
                }
            
                const comment = await commentModel.create(commentObject)
                res.status(200).json({comment})
}


export const listCommentService = async (req,res) => {
    const comments = await commentModel.find({onModel:'Comment'}).populate(
        [
            {
                path:'commentOnId',
                //match:{onModel:'Comment'}
                //select:'content -_id',
                populate:[{
                    path:'ownerId',
                    select:'username -_id'
                }]
            }
        ]
    )
    res.status(200).json({comments})
}