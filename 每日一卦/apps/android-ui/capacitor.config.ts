import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.iching.daily',
  appName: '周易每日一卦',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
