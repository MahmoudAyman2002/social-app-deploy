import express from "express"
import dotenv from 'dotenv'
dotenv.config()
import { database_connect } from "./DB/connection.js";
import { authController } from "./Modules/Auth/auth.controller.js";
import cors from 'cors'
import { userController } from "./Modules/User/user.controller.js";
import { globalErrorHandler } from "./Middleware/error-handler.middleware.js";
import { postController } from "./Modules/Post/post.controller.js";
import { commentController } from "./Modules/Comments/comment.controller.js";
import helmet from "helmet";
import rateLimit from 'express-rate-limit'
import { Server } from "socket.io";
import { establishIoConnection } from "./Utils/socket.utils.js";


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000 ,  // 15 minutes
    limit:2,
    message:'Too Many Requests From This IP , Please Try Again After 15 Minutes',
    legacyHeaders:false
})

const whitelist = [process.env.FRONTEND_ORIGIN , undefined]
const corsOptions = {
    origin:function(origin,callback){
        if(whitelist.indexOf(origin) !== -1){
            callback(null,true)
        }else{
            callback(new Error('Not allowed by CORS'))
        }
    }
}


async function bootStrap() {
    const app = express()

    
    app.use(express.json())

    app.use(limiter)
    app.use(helmet())
    app.use(cors(corsOptions))

    //serve static files
    //app.use('/Assets',express.static('Assets'))


    app.use("/auth",authController)
    app.use('/post',postController)
    app.use('/user',userController)
    app.use('/comments',commentController)
    
    app.use(globalErrorHandler)

    app.get("/", (req, res) => res.send("Hello World!"));

    database_connect()
    const server = app.listen(process.env.PORT, () => {
    console.log("Social APP Server is running on port",process.env.PORT);
    });
    // socket io
    const io = new Server(server,{
        cors:{
            origin:'*'
        }
    })

    establishIoConnection(io)
} 

export default bootStrap;
