import {v4 as uuidV4, validate as uuidValidate} from 'uuid';

export const generateUUID = ():string => {
    return uuidV4();
};

export const verifyUUID = (id: string):boolean => {
    return uuidValidate(id);
};