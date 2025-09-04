const { Sequelize } = require('sequelize');

const dbConfig = {
  user: 'Postgres', // 替换为你的PostgreSQL用户名
  password: 'Aidisoft', // 替换为你的PostgreSQL密码
  host: '192.168.1.1', // 替换为你的PostgreSQL主机
  port: 5432, // PostgreSQL默认端口
  database: 'sample' // 替换为你的数据库名
};

const sequelize = new Sequelize(dbConfig.database, dbConfig.user, dbConfig.password, {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: 'postgres',
  logging: false
});

module.exports = { sequelize, dbConfig };
