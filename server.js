const express = require('express');
const bodyParser = require('body-parser');
const paginaInicial = require('./routes/paginaInicial');
const estatistica = require('./routes/estatistica');
const ia = require('./routes/ia');
const path = require('path');

var app = express();
app.use(bodyParser.json());
app.use('/js', express.static('js'));
app.use('/chartjs', express.static(path.join(__dirname, 'node_modules', 'chart.js', 'dist')));
app.use('/api', paginaInicial);
app.use('/api', estatistica);
app.use('/api', ia);
app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'index.html'));
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
