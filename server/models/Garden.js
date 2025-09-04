const { DataTypes } = require('sequelize');
const { sequelize } = require('../db'); // 正确获取 sequelize 实例

const Garden = sequelize.define('Garden', {
  Id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  Number: { type: DataTypes.STRING, allowNull: false },
  GardenID: { type: DataTypes.STRING, allowNull: false },
  Name: { type: DataTypes.STRING, allowNull: false },
  Area: { type: DataTypes.FLOAT, allowNull: false },
  Note: { type: DataTypes.STRING, allowNull: true }
}, {
  tableName: 'Garden',
  timestamps: false
});

module.exports = Garden;
