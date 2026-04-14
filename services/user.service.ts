"use strict";

import { HttpCodes } from "../helpers/responseCodes";
import models from '../models/index';
import { Request } from "express";
import commonHelper from "../helpers/common";
import bcrypt from 'bcrypt';
import Users from "../models/users";
const { getUniversalEpochTime, createAuthToken,  } = new commonHelper();



export default class CommonBaseService {
  constructor() {
    this.Login = this.Login.bind(this);
    this.register = this.register.bind(this);
  }

  async Login(req: Request, callback: Function) {
    try {
      const { email, password } = req.body;
      const user = await Users.findOne({ where: { email: email } });
      if (!user) {
        return callback(null, { 'status': HttpCodes['API_FAILURE'], 'msg': 'InvalidEmailOrPassword', code: HttpCodes['BAD_REQUEST'], data: {} });
      }
      if (!user.status) {
        return callback(null, { 'status': HttpCodes['API_FAILURE'], 'msg': 'AccountNotActivated', code: HttpCodes['BAD_REQUEST'], data: {} });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return callback(null, { 'status': HttpCodes['API_FAILURE'], 'msg': 'InvalidEmailOrPassword', code: HttpCodes['BAD_REQUEST'], data: {} });
      }
      const authToken = await createAuthToken({ userId: user.userId, email: user.email }, '2h');

      return callback(null, { 'status': HttpCodes['API_SUCCESS'], 'msg': 'LoginSuccessful', code: HttpCodes['API_SUCCESS'], data: { token: authToken, } });
    } catch (error) {
      console.error('Login error:', error);
      return callback(null, { 'status': HttpCodes['API_FAILURE'], 'msg': 'LoginFailed', code: HttpCodes['BAD_REQUEST'], data: {} });
    }
  }

  async register(req: Request, callback: Function) {
      try {
      const { fullname, email, password, gender, mobile } = req.body;
      const userExist = await Users.findOne({ where: { email: email } });
      if (userExist) {
         return callback(null, { 'status': HttpCodes['API_FAILURE'], 'msg': 'EmailAlreadyExists', code: HttpCodes['BAD_REQUEST'], data: {} });
      }
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      const currentTime = await getUniversalEpochTime();
      const newUser = await models.Users.create({
        fullname,
        email,
        password: hashedPassword,
        gender,
        mobile,
        status: false,
        createdAt: currentTime,
        updatedAt: currentTime
      });


      const authToken = await createAuthToken({ userId: newUser.userId, email: newUser.email },'2h');
    return callback(null, { 'status': HttpCodes['API_SUCCESS'], 'msg': 'UserRegisteredSuccessfully', code: HttpCodes['CREATED'], data: {token : authToken} });
    } catch (error: any) {
      console.error('Register error:', error);
     return callback(null, { 'status': HttpCodes['API_FAILURE'], 'msg': 'RegistrationFailed', code: HttpCodes['BAD_REQUEST'], data: {} });
    }
  }
}

