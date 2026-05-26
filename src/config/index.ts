interface Config {
  JWT_API_SECRET: string,
  JWT_API_EXPIRESIN: string,
  PORT: string,
  DB_URI: string,
  ERP_DB_URI?: string,
  SALT: string,
  AWS: {
    REGION: string,
    ACCESS_KEY_ID: string,
    SECRET_ACCESS_KEY: string,
    BUCKET: string
  },
  SERVER_NAME: string,
  JWT_ERP_SECRET?: string,
  JWT_ERP_EXPIRESIN?: string,
  EMAIL_NOMADIC?: string,
  RESEND_API_KEY?: string,
  TDB_URL: string,
  ERP_URL?: string,
}

function configure(): Config {
  if (!process.env.JWTAPIEXPIRESIN) {
    throw new Error("process.env.JWTAPIEXPIRESIN not defined")
  } else if (!process.env.SALT) {
    throw new Error("process.env.SALT not defined")
  } else if (!process.env.DB) {
    throw new Error("process.env.DB not defined")
  } else if (!process.env.PORT) {
    throw new Error("process.env.PORT not defined")
  } else if (!process.env.JWTAPISECRET) {
    throw new Error("process.env.JWTAPISECRET not defined")
  } else if (!process.env.ACCESS_KEY_ID) {
    throw new Error("process.env.ACCESS_KEY_ID not defined")
  } else if (!process.env.SECRET_ACCESS_KEY) {
    throw new Error("process.env.SECRET_ACCESS_KEY not defined")
  } else if (!process.env.BUCKET) {
    throw new Error("process.env.BUCKET not defined")
  } else if (!process.env.REGION) {
    throw new Error("process.env.REGION not defined")
  } else if (!process.env.JWT_ERP_SECRET) {
    throw new Error("process.env.JWT_ERP_SECRET not defined")
  } else if (!process.env.JWT_ERP_EXPIRESIN) {
    throw new Error("process.env.JWT_ERP_EXPIRESIN not defined")
  } else if (!process.env.EMAIL_NOMADIC) {
    throw new Error("process.env.EMAIL_NOMADIC not defined")
  } else if (!process.env.RESEND_API_KEY) {
    throw new Error("process.env.RESEND_API_KEY not defined")
  } else if (!process.env.TDB_URL) {
    throw new Error("process.env.TDB_URL not defined")
  }
  return {
    JWT_API_SECRET: process.env.JWTAPISECRET,
    SALT: process.env.SALT,
    DB_URI: process.env.DB,
    ERP_DB_URI: process.env.ERP_DB || process.env.ERP_DB_URI,
    PORT: process.env.PORT,
    JWT_API_EXPIRESIN: process.env.JWTAPIEXPIRESIN,
    AWS: {
      REGION: process.env.REGION,
      ACCESS_KEY_ID: process.env.ACCESS_KEY_ID,
      SECRET_ACCESS_KEY: process.env.SECRET_ACCESS_KEY,
      BUCKET: process.env.BUCKET
    },
    SERVER_NAME: "BNM",
    JWT_ERP_SECRET: process.env?.JWT_ERP_SECRET,
    JWT_ERP_EXPIRESIN: process.env?.JWT_ERP_EXPIRESIN,
    EMAIL_NOMADIC: process.env?.EMAIL_NOMADIC,
    RESEND_API_KEY: process.env?.RESEND_API_KEY,
    TDB_URL: process.env?.TDB_URL,
    ERP_URL: process.env?.ERP_URL,
  }
}
export const config = configure();
