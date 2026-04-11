import crypto from 'crypto';
import 'dotenv/config';

type DBConfig = {
  username: string;
  password: string;
  database: string;
  host: string;
  dialect: string;
};

// Ensure required environment variables exist
function getEnvVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}



// Load database configuration
const config: DBConfig = {
  username: getEnvVariable('DBUSERNAME'),
  password: getEnvVariable('PASSWORD'),
  database: getEnvVariable('DATABASE'),
  host: getEnvVariable('DBHOST'),
  dialect: getEnvVariable('DIALECT'),
};

const environments: Record<string, DBConfig> = {
  development: config,
  localhost: config,
  staging: config,
  production: config,
};

// Resolve environment
const env = process.env.NODE_ENV || 'localhost';
if (!environments[env]) {
  console.warn(`Warning: Invalid NODE_ENV value '${env}', falling back to 'development'`);
}

const finalConfig = environments[env] || environments['development'];

export default finalConfig;
module.exports = finalConfig;
