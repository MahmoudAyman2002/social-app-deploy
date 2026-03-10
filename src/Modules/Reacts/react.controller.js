
import { Router } from "express";
import * as reactServices from './Services/react.service.js'
import { authenticationMiddleware } from "../../Middleware/authentication.middleware.js";
import { errorHandler } from "../../Middleware/error-handler.middleware.js";


const reactController = Router()

reactController.post(
    '/add/:reactOnId',
    authenticationMiddleware(),
    errorHandler(reactServices.addReactService)
)

reactController.delete(
    '/delete/reactId',
    authenticationMiddleware(),
    errorHandler(reactServices.deleteReactService)
)

export{reactController}