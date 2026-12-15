const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const router = express.Router();
const db = require('../db/database');
const e = require('express');

// yeni alışkanlık ekleme
router.post('/', requireAuth, (req, res) => {
    const name = req.body.name;
    const description = req.body.description;
    const icon = req.body.icon;
    const type = req.body.type;
    const target = req.body.target;
    const start_date = req.body.start_date;
    const end_date = req.body.end_date;
    const weekdays = req.body.weekdays;

    // eksik veya hatalı bilgi kontrolü
    if(!name || !type || !start_date){
        return res.status(400).json({ error: 'Alışkanlık adı, türü ve başlangıç tarihi zorunludur.' });
    }

    if(type !== 'boolean' && type !== 'numeric'){
        return res.status(400).json({ error: 'Alışkanlık türü geçersiz.' });
    }
    if(type === 'numeric' && !target){
        return res.status(400).json({ error: 'Sayısal alışkanlık için hedef zorunludur.' });
    }
    if(!Array.isArray(weekdays) || weekdays.length === 0){
        return res.status(400).json({ error: 'En az bir gün seçmelisin.' });
    }

    // alışkanlığın sahibi, giriş yapan kullanıcı
    const userId = req.session.userId;

    // alışkanlık ve günleri ya birlikte kaydedilir ya hiç kaydedilmez
    const createHabit = db.transaction(() => {
        const result = db
            .prepare('INSERT INTO habits (user_id, name, description, icon, type, target, start_date, end_date) VALUES (?, ?, ? , ?, ?, ?, ?, ?)')
            .run(userId, name, description, icon || 'star', type, target, start_date, end_date);
        const habitId = result.lastInsertRowid;

        // seçilen her gün için bir satır
        const habit_days = db.prepare('INSERT INTO habit_days (habit_id, weekday) VALUES (?, ?)');
        for (const weekday of weekdays){
            habit_days.run(habitId, weekday);
        }

        return habitId;
    });

    // yukarıda sadece tanımlandı, burada çalışır
    const habitId = createHabit();
    return res.status(201).json({id: habitId, name: name, weekdays: weekdays});
});

module.exports = router;