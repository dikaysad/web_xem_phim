import schedule from 'node-schedule';
import User from '../models/user.model.js';

class CleanupService {
  startCleanupJob() {
    // Run cleanup job every minute to check for expired unverified accounts
    schedule.scheduleJob('* * * * *', async () => {
      try {
        const now = new Date();
        
        // Delete unverified accounts where verification code has expired (older than 10 minutes)
        const result = await User.deleteMany({
          isVerified: false,
          verificationCodeExpires: { $lt: now }
        });

        if (result.deletedCount > 0) {
          console.log(`[${new Date().toISOString()}] Cleanup job: Deleted ${result.deletedCount} unverified account(s)`);
        }
      } catch (error) {
        console.error('Error in cleanup job:', error);
      }
    });

    console.log('Cleanup job started: Checking every minute for expired unverified accounts');
  }
}

export default new CleanupService();
