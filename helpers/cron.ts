import cron from 'node-cron'
import CronService from '../services/cron.service';

const {activateUsersAfter15Minutes} = new CronService();
cron.schedule('* * * * *', () => {
    activateUsersAfter15Minutes();
    console.log('running a task every minute');
})
