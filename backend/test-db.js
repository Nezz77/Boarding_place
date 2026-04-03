const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
        .then(() => {
           console.log("readyState: " + mongoose.connection.readyState);
           process.exit(0);
        })
        .catch(err => {
           console.log("Connect error: " + err.message);
           process.exit(1);
        });
