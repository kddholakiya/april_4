import { Request, Response } from "express";
export interface ICommonResponse {
    status: string | boolean;
    msg: string;
    code: number;
    data?: any;
    dropDownData?: any;
    total?: number;
}



export interface CustomResponse extends Response {
    __(message: string): string;
}
