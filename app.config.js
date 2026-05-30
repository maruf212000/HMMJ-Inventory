module.exports = ({ config }) => {
  const isProd = process.env.APP_ENV === 'prod';
  
  return {
    ...config,
    ios: {
      ...config.ios,
      googleServicesFile: isProd ? "./GoogleService-Info-prod.plist" : "./GoogleService-Info.plist",
    },
    android: {
      ...config.android,
      googleServicesFile: isProd ? "./google-services-prod.json" : "./google-services.json",
    }
  };
};
