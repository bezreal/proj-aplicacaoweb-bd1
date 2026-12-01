require('dotenv').config();

const mysql = require('mysql2');

const mysqlconnection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'obras_rj',
    multipleStatements: true,
    allowPublicKeyRetrieval: true
});

mysqlconnection.connect((err) => {
    if (err) {
        console.error('Erro ao conectar!', err);
        return;
    };
        console.log('Conectado!');
});


module.exports = mysqlconnection;