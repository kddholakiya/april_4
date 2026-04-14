
import { body } from 'express-validator';
const models = require('./../../models/index');
const { Op } = require("sequelize");

export const register = [
  body('fullname').trim().notEmpty().withMessage('FullnameRequired'),
  body('fullname').trim().isLength({ min: 2 }).withMessage('FullnameMinLength'),
  body('fullname').trim().isLength({ max: 100 }).withMessage('FullnameMaxLength'),
  body('email').trim().notEmpty().withMessage('EmailRequired'),
  body('email').trim().isEmail().withMessage('ValidEmailFormat'),

  body('password').trim().notEmpty().withMessage('PasswordRequired'),
  body('password').trim().isLength({ min: 6 }).withMessage('PasswordMinLength'),
  body('password').trim().matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/)
    .withMessage('PasswordStrength'),
  body('confirmPassword').trim().notEmpty().withMessage('ConfirmPasswordRequired'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('PasswordConfirmationDoesNotMatch');
    }
    return true;
  }),
  body('gender').trim().notEmpty().withMessage('GenderRequired'),
  body('gender').custom((value) => {
    const gender = value.toString().trim().toLowerCase();
    if (!['male', 'female', 'other'].includes(gender)) {
      throw new Error('InvalidGender');
    }
    return true;
  }),
  body('mobile').trim().notEmpty().withMessage('MobileRequired'),
  body('mobile').isMobilePhone('any').withMessage('InvalidMobileNumber')
];

export const updateUser = [
  body('fullname').optional().trim().isLength({ min: 2 }).withMessage('FullnameMinLength'),
  body('fullname').optional().trim().isLength({ max: 100 }).withMessage('FullnameMaxLength'),
  body('email').optional().trim().isEmail().withMessage('ValidEmailFormat'),
  body('email').optional().trim().custom(async (value, { req }) => {
    return new Promise<void>((resolve, reject) => {
      return models.Users.findAll({
        where: {
          email: { [Op.eq]: value },
          userId: { [Op.ne]: req.params?.userId || 0 }
        }
      }).then((user: string | any[]) => {
        if (user.length > 0) {
          return reject();
        } else {
          return resolve();
        }
      }).catch(() => {
        return reject();
      });
    });
  }).withMessage('EmailAlreadyExists'),
  body('gender').optional().custom((value) => {
    if (!value) return true;
    const gender = value.toString().trim().toLowerCase();
    if (!['male', 'female', 'other'].includes(gender)) {
      throw new Error('InvalidGender');
    }
    return true;
  }),
  body('mobile').optional().isMobilePhone('any').withMessage('InvalidMobileNumber')
];

export const login = [
  body('email').trim().notEmpty().withMessage('EmailRequired'),
  body('email').trim().isEmail().withMessage('ValidEmailFormat'),
  body('password').trim().notEmpty().withMessage('PasswordRequired'),
  body('password').trim().isLength({ min: 6 }).withMessage('PasswordMinLength')
];

export const socialLogin = [
  body('socialId').trim().notEmpty().withMessage('socialIdRequired'),
];
