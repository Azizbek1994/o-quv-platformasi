const cors = require('cors');
app.use(cors()); // Hamma joydan so'rov kelishiga ruxsat beradi
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware sozlamalari
app.use(cors());
app.use(bodyParser.json());

// Hozircha oddiy massivda saqlaymiz:
let applications = [];

// Foydalanuvchilar va ularning faol seanslarini saqlaymiz
let users = [
    { username: 'admin', password: '123', activeToken: null }
];

// server.cjs ga qo'shing:
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    // Yangi user qo'shamiz
    users.push({ username, password, activeToken: null });
    res.json({ message: "Ro'yxatdan o'tdingiz!" });
});

// 1. Arizalarni qabul qilish (POST so'rovi)
app.post('/api/submit-application', (req, res) => {
  const { name, phone, courseType } = req.body;
  if (!name || !phone || !courseType) {
    return res.status(400).json({ message: 'Barcha maydonlar majburiy.' });
  }
  
const cors = require('cors');
app.use(cors({
  origin: '*', // Hamma manzillardan ruxsat berish
  methods: ['GET', 'POST']
}));

  const newApp = {
    id: Date.now(),
    name,
    phone,
    courseType,
    date: new Date().toISOString()
  };

  applications.push(newApp);
  console.log('Yangi ariza:', newApp);
  
  sendNotificationEmail(newApp)
  res.status(200).json({ message: 'Ariza muvaffaqiyatli qabul qilindi' });
});
// Avval nodemailer paketini o'rnatish lozim: npm install nodemailer

const nodemailer = require('nodemailer');

// ... qolgan kodingiz ...

// Email yuborish uchun ushbu funksiyani qo'shing
async function sendNotificationEmail(newApp) {
  // 1. "Transporter" ni sozlash (pochta serveriga ulanish)
  let transporter = nodemailer.createTransport({
    service: 'gmail', // Yoki boshqa provayderingiz: 'Outlook', 'Yandex'
    auth: {
      user: 'azizrazzoqchamangulbibi@gmail.com', // <-- SIZNING POCHTANGIZ BU YERDA
      pass: 'Aziz19920809@' // <-- SIZNING PAROLINGIZ BU YERDA
    }
  });

  // 2. Xat mazmunini aniqlash
  let mailOptions = {
    from: 'azizrazzoqchamangulbibi@gmail.com',
    to: 'azizrazzoqchamangulbibi@gmail.com', // <-- ADMIN POCHTASI BU YERDA
    subject: 'Yangi ariza keldi!',
    html: `
      <p>Yangi talaba arizasi qoldirdi:</p>
      <ul>
        <li>Ism: ${newApp.name}</li>
        <li>Telefon: ${newApp.phone}</li>
        <li>Kurs turi: ${newApp.courseType}</li>
      </ul>
    `
  };

  // 3. Xatni yuborish
  try {
    await transporter.sendMail(mailOptions);
    console.log('Email muvaffaqiyatli yuborildi');
  } catch (error) {
    console.error('Email yuborishda xato:', error);
  }
}

// ... app.post('/api/submit-application', (req, res) => { ... ichida

// Arizani massivga saqlagandan keyin yuborish funksiyasini chaqiring (taxminan 30-qatordan keyin)
// applications.push(newApp);
// console.log('Yangi ariza:', newApp);

// ---> QO'SHILADIGAN QATOR:


// ... app.post tugashi ...
// 2. Arizalarni filtrlash va chiqarish (GET so'rovi)
app.get('/api/applications', (req, res) => {
  const { type } = req.query;

  let filteredApps = applications;

  if (type && type !== 'Barcha kurslar') {
    filteredApps = applications.filter(app => app.courseType === type);
  }

  res.status(200).json(filteredApps);
});


// 2. Login qilish va tokenni bazaga yozish
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ message: 'Login yoki parol xato!' });
    }

    // Har safar yangi login bo'lganda yangi tasodifiy kod yaratiladi
    const newToken = Math.random().toString(36).substring(2, 15);
    
    // ESKI TOKEnni yangisi bilan almashtiramiz - bu eng muhim qism!
    user.activeToken = newToken;

    res.json({ token: newToken, message: 'Muvaffaqiyatli kirdingiz' });
});

// 3. Tokenni tekshirish (Middleware)
const checkSession = (req, res, next) => {
    const userToken = req.headers['authorization']; // Brauzerdan kelgan kod
    const username = req.headers['username'];

    const user = users.find(u => u.username === username);

    if (user && user.activeToken === userToken) {
        next(); // Tokenlar mos kelsa, ishlashga ruxsat
    } else {
        res.status(403).json({ message: 'Sizning seansingiz eskirgan yoki boshqa qurilmadan kirilgan!' });
    }
};

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} manzilida ishlamoqda`);
});