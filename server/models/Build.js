const { DataTypes } = require('sequelize');
const { sequelize } = require('../db'); // 注意这里要解构

// 不手动声明字段，自动推断所有字段和类型
const Build = sequelize.define('Build', {}, {
  tableName: 'Build',
  timestamps: false
});

module.exports = Build;
