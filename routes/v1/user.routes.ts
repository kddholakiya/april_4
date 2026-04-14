import CommonBaseController from "../../controllers/user.controller";
import * as UserValidation from '../../helpers/validation/user.validation';
import commonHelper from "../../helpers/common";
const { Login , register } = new CommonBaseController();
const router = require('express').Router();
const { checkValidationError } = new commonHelper();


module.exports = function () {
    router.post('/login', UserValidation.login, checkValidationError, Login);
    router.post('/register', UserValidation.register, checkValidationError, register);
    return router;
}();
