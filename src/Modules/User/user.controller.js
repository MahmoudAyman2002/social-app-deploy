import { Router } from "express";
import * as chatServices from './Services/chat.service.js'
import * as usersServices from './Services/profile.service.js' 
import { errorHandler } from "../../Middleware/error-handler.middleware.js";
import { multerHost, multerLocal } from "../../Middleware/multer.middleware.js";
import { imageExtensions } from "../../Constants/constant.js";
import { authenticationMiddleware } from "../../Middleware/authentication.middleware.js";

const userController = Router()

userController.patch(
    '/upload-profile',
    authenticationMiddleware(),
    multerLocal('Users/Profile',imageExtensions).single('profile'),
    //Multer('Users/Profile',imageExtensions).array('image',2),
    // Multer('Users/Profile',imageExtensions).fields(
    //     [
    //         {
    //             name:'profile',
    //             maxCount:1
    //         },
    //         {
    //             name:'cover',
    //             maxCount:3
    //         }
    //     ]
    // ),
    errorHandler(usersServices.uploadProfilePicture))


    userController.patch(
    '/upload-covers',
    authenticationMiddleware(),
    multerLocal('Users/Covers',imageExtensions).array('covers',3),
    errorHandler(usersServices.uploadCoverPicture))


    userController.patch(
    '/upload-cloud-profile',
    authenticationMiddleware(),
    multerHost(imageExtensions).single('profile'),
    errorHandler(usersServices.uploadPictureCloud))


    userController.patch(
    '/upload-cloud-cover',
    authenticationMiddleware(),
    multerHost(imageExtensions).array('covers',3),
    errorHandler(usersServices.uploadCoverPictureCloud))

    userController.delete(
        '/delete-account',
        authenticationMiddleware(),
        errorHandler(usersServices.deleteAccount)
    )

    userController.get(
        '/get-profile',
        authenticationMiddleware(),
        errorHandler(usersServices.getProfile)
    )

    userController.post(
        '/send-friend-request/:requestToId',
        authenticationMiddleware(),
        errorHandler(usersServices.sendFriendRequestService)
    )

    userController.patch(
        '/accept-friend-request/:requestFromId',
        authenticationMiddleware(),
        errorHandler(usersServices.acceptFriendRequestService)
    )

    userController.get(
        '/list-friends',
        authenticationMiddleware(),
        errorHandler(usersServices.listFriendService)
    )


    userController.get(
        '/get-chat-history/:receiverId',
        authenticationMiddleware(),
        errorHandler(chatServices.getChatHistoryService)
    )
export{userController}



/**
 * .single => req.file
 * .array => req.files
 * .fields => req.files
 * 
 */