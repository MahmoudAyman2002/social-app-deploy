import { Router } from "express";
import * as commentServices from './Services/comment.service.js'
import { authenticationMiddleware } from "../../Middleware/authentication.middleware.js";
import { checkIfUserExist } from "../../Middleware/check-users.middleware.js";
import { multerHost } from "../../Middleware/multer.middleware.js";
import { imageExtensions } from "../../Constants/constant.js";
import { errorHandler } from "../../Middleware/error-handler.middleware.js";
const commentController = Router()




commentController.post(
    '/create',
    authenticationMiddleware(),
    multerHost(imageExtensions).array('images',3),
    checkIfUserExist,
    errorHandler(commentServices.addCommentService)
)

commentController.get(
    '/list',
    authenticationMiddleware(),
    errorHandler(commentServices.listCommentService)
)


export{commentController}