require('dotenv').config();
// const { sendEmail } = require('./services/emailService');
const { sendEmail } = require('./emailService');



sendEmail(
  'avishkarmashewadi@gmail.com',
  'Test MMS Email',
  '<p>If you get this, SMTP works!</p>'
)
.then(() => console.log('✅ Email sent!'))
.catch(err => console.error('❌ Email failed:', err));
