const express = require('express');
const bodyParser = require('body-parser');
const paginaInicial = require('./routes/paginaInicial');

var app = express();
app.use(bodyParser.json());
app.use(express.static('./html'));
app.use('/js', express.static('js'));


app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});

app.use('/api', paginaInicial);


app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
