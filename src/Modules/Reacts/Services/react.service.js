import { Reacts } from "../../../Constants/constant.js"
import { commentModel } from "../../../DB/models/comment.model.js"
import { postModel } from "../../../DB/models/post.model.js"
import { reactModel } from "../../../DB/models/reacts.model.js"


export const addReactService = async (req,res) => {
    const {_id:ownerId} = req.loggedInUser
    const {reactOnId} = req.params
    const {reactType,onModel} = req.body

            if(onModel == 'Post') {
                const post = await postModel.findById(reactOnId)
            
            if(!post){
                return res.status(400).json({message:'Post Not Found or comments are not allowed on this post'})
                }
    
            }else if(onModel== 'Comment'){
                const comment = await commentModel.findById(reactOnId)
                if(!comment){
                    return res.status(400).json({message:'Comment Not Found'})
                }
            }

            const reacts = object.values(Reacts)
            if(!reacts.includes(reactType)){
                return res.status(400).json({message:'Invalid React Type'})
            }

            const newReact = await reactModel.create({
                reactOnId,
                onModel,
                ownerId,
                reactType
            })

            res.status(200).json({newReact})
}


export const deleteReactService = async(req,res) => {
    const {_id:ownerId} = req.loggedInUser
    const {reactId} = req.params

    const deleteReact = await reactModel.findOneAndDelete({
        _id:reactId,
        ownerId
    })

    if(!deleteReact){
        return res.status(400).json({message:'React Not Found'})
    }

    return res.status(200).json({message:'React Deleted Successfully'})
}