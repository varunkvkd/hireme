const mongoose = require('mongoose');

mongoose
  .connect(`mongodb://localhost:27017/${process.env.DB}`)
  .then(() => {
    console.log('DB CONNECTED!');
  })
  .catch(e => {
    console.error('DB connection Error:', e.message);
  });

module.exports = mongoose;
