import crypto from 'crypto';
import { validationResult } from 'express-validator';
import { HttpCodes } from './responseCodes';
import jwt from "jsonwebtoken";
import path from 'path';
import ejs from 'ejs';
import nodemailer from 'nodemailer';
import { ICommonResponse, CustomResponse, } from "../Types/commonTypes"
import models from './../models/index';
import { SentMessageInfo } from 'nodemailer';



const transporter = nodemailer.createTransport(({
  service: 'gmail',
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
}));



export default class autorizationController {
  constructor() {
    this.getUniversalEpochTime = this.getUniversalEpochTime.bind(this);
    this.commonResponce = this.commonResponce.bind(this);
    this.checkValidationError = this.checkValidationError.bind(this);
    this.createAuthToken = this.createAuthToken.bind(this);
    this.verifyAuthToken = this.verifyAuthToken.bind(this);
    this.SendMail = this.SendMail.bind(this);
  }

  // Get Universal Time Coordinated
  async getUniversalEpochTime() {
    const date = new Date();
    const timeStamp = Math.round(date.getTime() / 1000);
    return timeStamp;
  }

  // Function to set common responce in all Controller.
  async commonResponce(res: CustomResponse, error: ICommonResponse, result: ICommonResponse) {
    if (error) {
      res.status(200).json({ status: false, message: res.__("api.errors.SomethingWrong"), code: HttpCodes['BAD_REQUEST'], data: error, total: 0 });
    } else {
      if ( result && (result.status === HttpCodes.API_FAILURE || result.status === 'customError' || result.status === false || result.status === 'false') ) {
        res.status(200).json({ status: false, message: res.__(`api.errors.${result.msg}`), code: result.code, data: result.data, total: result?.total });
      } else {
        res.status(200).json({ status: true, message: res.__(`api.msg.${result.msg}`), code: result.code, data: result.data, dropDownData: result?.dropDownData, total: result?.total });
      }
    }
  }

  // check validation error before API responce
  async checkValidationError(req: any, res: any, next: () => void) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(200).json({ message: res.__(`api.errors.${errors.array()[0].msg}`), code: HttpCodes['CONTENT_NOT_FOUND'], data: {} });
    } else {
      next();
    }
  }

  //create authorization token
  async createAuthToken(data: string | object | Buffer, expireTime: any) {
    const secretKey =  process.env.JWT_SECRET as string;
    const newToken = jwt.sign(data, secretKey, { expiresIn: expireTime });
    return newToken;
  }

  // API Authorization
  async verifyAuthToken(req: any, res: any, next: Function) {
    try {
      const token = req.headers['authorization'];
      const secretKey =  process.env.JWT_SECRET as string;

      if (!token) {
        return res.status(200).json({
          message: res.__("api.errors.AuthenticationFailed"),
          code: HttpCodes['UNAUTHORIZED'],
        });
      }


      // Wrapping jwt.verify in a Promise to handle async
      const decoded = await new Promise<any>((resolve, reject) => {
        jwt.verify(token, secretKey, (err: any, decoded: any) => {
          if (err) {
            reject(err);
          }
          resolve(decoded);
        });
      });

      if (!decoded || typeof decoded === 'string' || !decoded.userId) {
        console.log("error in token verification");
        return res.status(200).json({
          message: res.__("api.errors.AuthenticationFailed"),
          code: HttpCodes['UNAUTHORIZED'],
          data: {},
        });
      }

      req.body.currentUserId = decoded.userId;
      const user = await models.Users.findOne({ where: { userId: decoded.userId } });

      if (user) {
        // Check if user account is activated
        if (!user.status) {
          return res.status(200).json({ message: res.__("api.errors.AccountNotActivated"), code: HttpCodes['UNAUTHORIZED'], data: {}, });
        }
        return next();
      } else {
        console.log("user is not there");
        return res.status(200).json({ message: res.__("api.errors.AuthenticationFailed"), code: HttpCodes['UNAUTHORIZED'], data: {}, });
      }
    } catch (error) {
      console.log("token catch error");
      return res.status(200).json({ message: res.__("api.errors.AuthenticationFailed"), code: HttpCodes['UNAUTHORIZED'], data: {}, });
    }
  }

  // send a mail using google
  async SendMail(templatePath: string, emailData: any) {
    try {
      // Render the email template
      const renderFile: string = await ejs.renderFile(templatePath, emailData); // Ensure type is string
      let fromEmail = process.env.EMAIL_FROM;

      // Set mail options
      let mailOptions = {
        from: fromEmail,
        to: emailData.to,
        subject: emailData.subject,
        html: renderFile,
        attachments: []
      };

      // Send the email
      transporter.sendMail(mailOptions, (error: Error | null, info: SentMessageInfo) => {
        if (error) {
          console.log(error, "error in send mail");
        } else {
          console.log('Email sent: ' + info.response); // info is of type SentMessageInfo
        }
      });
    } catch (error) {
      console.log('Error in SendMail:', error);
    }
  }


}
