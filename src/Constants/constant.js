

export const systemRoles = {
    ADMIN:'admin',
    USER:'user',
    SUPER_ADMIN:'super-admin'
}
export const genderEnum = {
    MALE:'male',
    FEMALE:'female',
    NOT_SPECIFIED:'not-specified'
}

const {ADMIN,USER,SUPER_ADMIN} = systemRoles

export const ADMIN_USER = [ADMIN,USER]
export const ADMIN_SUPER_ADMIN = [ADMIN,SUPER_ADMIN]
export const USER_SUPER_ADMIN =[USER,SUPER_ADMIN]

export const providersEnum = {
    GOOGLE:'google',
    FACEBOOK:'facebook',
    SYSTEM:'system',
}

export const imageExtensions = ['image/jpg','image/jpeg','image/png']
export const videoExtensions = ['video/mp4','video/avi','video/mov']
export const documentExtensions = ['application/pdf','application/json','application/javascript']


export const Reacts = {
    LIKE:'like',
    LOVE:'love',
    HAHA:'haha',
    WOW:'wow',
    SAD:'sad',
    ANGRY:'angry'
}