import { chatModel } from "../../../DB/models/chat.model.js"
import { authenticationMiddleware } from "../../../Middleware/authentication.middleware.js"




export const getChatHistoryService = async (req,res) => {
    const {_id} = req.loggedInUser
    const {receiverId} = req.params

    const chat = await chatModel.findOne(
        {
            $or:[
                {senderId:_id,receiverId},
                {receiverId:_id,senderId:receiverId}
            ]
        }
    ).populate([
        {
            path:'senderId',
            select:'username profilePicture'
        },
        {
            path:'receiverId',
            select:'username profilePicture'
        },
        {
            path:'messages.senderId',
            select:'username profilePicture'
        }
    ])


    return res.status(200).json({message: 'Chat history fetched Successfully' , chat})
}




export const sendMessagesService = async (socket) => {

    return socket.on('sendMessage',async(message) => {
        const loggedInUser = await authenticationMiddleware(socket.handshake.auth.accesstoken)
        const {receiverId,body} = message

        const chat = await chatModel.findOneAndUpdate(
        {
            $or:[
                {senderId:loggedInUser._id,receiverId},
                {receiverId:loggedInUser._id,senderId:receiverId}
            ]
        },
        {
            $addToSet:{
                messages:{
                    body,
                    senderId:loggedInUser._id
                }
            }
        }
    )

    if(!chat){
        chat = new chatModel({
            senderId:loggedInUser._id,
            receiverId,
            messages:[{
                body,
                senderId:loggedInUser._id
            }]
        })
        chat = await chatModel.save()
    }

    socket.emit('successMessage',{body,chat})

    const receiverSocket = socketConnections.get(receiverId.toString())
    socket.to(receiverSocket).emit('receiveMessage',{body})
    })
}