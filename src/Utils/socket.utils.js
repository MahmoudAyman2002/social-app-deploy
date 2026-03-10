import { authenticationMiddleware } from "../Middleware/authentication.middleware.js"
import { sendMessagesService } from "../Modules/User/Services/chat.service.js"


const socketConnections = new Map()

export const registerSocketId = async (handshake,id)=> {
    // get loggedIn user data
    const accesstoken = handshake.auth.accesstoken
    //verify token
    const user = await authenticationMiddleware(accesstoken)
    // store socketId
    socketConnections.set(user?._id?.toString(),id)

    return 'Socket Connected Successfully'
}

export const  removeSocketId = async (socket) =>{
    return socket.on('disconnect',async()=>{
    // get loggedIn user data
    const accesstoken = socket.handshake.auth.accesstoken
    //verify token
    const user = await authenticationMiddleware(accesstoken)

    socketConnections.delete(user?._id?.toString())

    console.log('Socket disconnected',user?._id?.toString());
    return 'Socket Disconnected Successfully'
    })
}

export const establishIoConnection = (io) => {
    return io.on('connection' , async(socket) => {
        // register socketId
        await registerSocketId(socket.handshake,socket.id)

        await sendMessagesService(socket)

        await removeSocketId(socket.handshake)
    })
}