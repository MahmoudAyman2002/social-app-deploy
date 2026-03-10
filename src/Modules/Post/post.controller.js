import { Router } from "express";
import * as postServices from './Services/post.service.js'
import { authenticationMiddleware} from "../../Middleware/authentication.middleware.js";
import {errorHandler} from '../../Middleware/error-handler.middleware.js'
import{multerHost}from'../../Middleware/multer.middleware.js'
import { imageExtensions } from "../../Constants/constant.js";
import { checkIfUserExist } from "../../Middleware/check-users.middleware.js";
const postController = Router({
    caseSensitive:true,
    strict:true,
    //  mergeParams:true
})

postController.post(
    '/create',
    authenticationMiddleware(),
    multerHost(imageExtensions).array('images',3),
    checkIfUserExist,
    errorHandler(postServices.addPostService)
)
postController.get(
    '/list',
    authenticationMiddleware(),
    errorHandler(postServices.listPosts)
)

export{postController}