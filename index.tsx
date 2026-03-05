
import React, { useState} from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// ... importlar ...

const ApplicationForm: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [courseType, setCourseType] = useState('Onlayn');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const formData = { name, phone, courseType };

    try {
      const response = await fetch('http://localhost:3001/api/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert('Arizangiz muvaffaqiyatli qabul qilindi!');
        setName('');
        setPhone('');
      } else {
        alert('Arizani yuborishda xatolik yuz berdi.');
      }
    } catch (error) {
      console.error(error);
      alert('Tarmoqqa ulanishda muammo yuz berdi. Server ishlayaptimi tekshiring.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" required />
      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefon raqamingiz" required />
      <select value={courseType} onChange={(e) => setCourseType(e.target.value)}>
        <option value="Onlayn">Onlayn kurs</option>
        <option value="Oflayn">Oflayn kurs</option>
      </select>
      <button type="submit">Ariza topshirish</button>
    </form>
  );
};
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
