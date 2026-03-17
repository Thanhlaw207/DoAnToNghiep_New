import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',      // Mặc định của XAMPP là root
  password: '',      // Mặc định của XAMPP là để trống
  database: 'didongqa_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;