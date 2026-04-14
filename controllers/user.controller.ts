"use strict";
import commonHelper from "../helpers/common";
import { ICommonResponse, CustomResponse } from "../Types/commonTypes"
import CommonBaseService from "../services/user.service"
import { Request,  } from "express";
const { commonResponce } = new commonHelper();


export default class CommonBaseController {
  private commonBase: CommonBaseService;
  constructor() {
    this.commonBase = new CommonBaseService();
    this.Login = this.Login.bind(this);
    this.register = this.register.bind(this);

  }

  async Login(req: Request, res: CustomResponse) {
    this.commonBase.Login(req, async (error: ICommonResponse, result: ICommonResponse) => {
      await commonResponce(res, error, result);
    })
  }
  async register(req: Request, res: CustomResponse) {
    this.commonBase.register(req, async (error: ICommonResponse, result: ICommonResponse) => {
      await commonResponce(res, error, result);
    })
  }
}
