
import { Router } from "express";
import * as authServices from './Services/authentication.service.js'
import { errorHandler } from "../../Middleware/error-handler.middleware.js";

const authController = Router()

authController.post('/signup',errorHandler(authServices.signUpService))
authController.put('/confirm-email',errorHandler(authServices.confirmEmailService))
authController.post('/login',errorHandler(authServices.signInService))
authController.post('/gmail-login',errorHandler(authServices.gmailLoginService))
authController.post('/gmail/signup',errorHandler(authServices.gmailRegisterService))
export {authController}