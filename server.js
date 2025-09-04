// 后端登录API服务，Node.js + Express + mssql
// 需先安装依赖：npm install express mssql body-parser
const express = require('express');
const sql = require('mssql');
const bodyParser = require('body-parser');
const { sequelize, dbConfig } = require('./server/db');
const GardenRouter = require('./server/routes/Garden');
const BuildRouter = require('./server/routes/Build');
const RoomRouter = require('./server/routes/Room');
const customerRouter = require('./server/routes/customer');

const app = express();
app.use(bodyParser.json());

// 登录API（bcrypt加密校验）
const bcrypt = require('bcryptjs');
app.post('/api/login', async (req, res) => {
  const { number, password } = req.body;
  if (!number || !password) {
    return res.json({ code: 1, msg: '账号和密码不能为空' });
  }
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    // 查找账号，取出加密密码
    const result = await pool.request()
      .input('number', sql.VarChar, number)
      .query('SELECT id, number, password FROM t_user WHERE number = @number');
    if (result.recordset.length > 0) {
      const user = result.recordset[0];
      const match = await bcrypt.compare(password, user.password);
      if (match) {
        delete user.password;
        return res.json({ code: 0, user, token: 'mock-token' });
      } else {
        return res.json({ code: 2, msg: '账号或密码错误' });
      }
    } else {
      return res.json({ code: 2, msg: '账号或密码错误' });
    }
  } catch (e) {
    return res.json({ code: 500, msg: '服务器异常', error: e.message });
  } finally {
    if (pool) pool.close();
  }
});

// 注册 Build、Garden、customer 路由
app.use('/api/Garden', GardenRouter);
app.use('/api/Build', BuildRouter);
app.use('/api/Room', RoomRouter);
app.use('/api/customer', customerRouter);

// 测试数据库连接（Sequelize）
sequelize.authenticate()
  .then(() => console.log('Sequelize MSSQL 连接成功'))
  .catch(err => console.error('Sequelize 数据库连接失败:', err));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
//