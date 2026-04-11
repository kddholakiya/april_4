"use strict";

import Users from '../models/users';
import commonHelper from '../helpers/common';
import path from 'path';
const Op = require('sequelize').Op;
const { getUniversalEpochTime, SendMail } = new commonHelper();

export default class CronService {
  constructor() {
    this.activateUsersAfter15Minutes = this.activateUsersAfter15Minutes.bind(this);
  }

   async activateUsersAfter15Minutes() {
    try {
      const currentTime = await getUniversalEpochTime();
      const fifteenMinutesAgo = currentTime - (15 * 60);
      const usersToActivate = await Users.findAll({ where: { status: false, createdAt: { [Op.lte]: fifteenMinutesAgo } } });
      if (usersToActivate.length > 0) {
        const userIds = usersToActivate.map(user => user.userId);
        await Users.update( { status: true, updatedAt: currentTime }, { where: { userId: { [Op.in]: userIds } } } );
        for (const user of usersToActivate) {
          await this.sendActivationEmail(user);
        }
        console.log(`Activated ${usersToActivate.length} users after 15 minutes:`, userIds);
      }
    } catch (error) {
      console.error('Error activating users:', error);
    }
  }

  private async sendActivationEmail(user: Users) {
    try {
      const templatePath = path.join(__dirname, '../../views/user-activation.ejs');

      const emailData = {
        to: user.email,
        subject: 'Welcome! Your Account Has Been Activated',
        user: {
          fullname: user.fullname,
          email: user.email
        },
      };
      await SendMail(templatePath, emailData);
      console.log(`Activation email sent to: ${user.email}`);
    } catch (error) {
      console.error(`Error sending activation email to ${user.email}:`, error);
    }
  }


}
