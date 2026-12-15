const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const router = express.Router();
const db = require('../db/database');
const getToday = require('../utils/date');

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

// alışkanlıkları listeleme, arşivlenenler gelmez
router.get('/', requireAuth, (req, res) => {
    const userId = req.session.userId;

    const habits = db
        .prepare('SELECT id, name, description, icon, type, target, start_date, end_date, is_favorite FROM habits WHERE user_id = ? AND archived_at IS NULL ORDER BY created_at')
        .all(userId);
    
    return res.status(200).json(habits);
});

// alışkanlık arşivleme, satır silinmez
router.patch('/:id/archive', requireAuth, (req, res) => {
    const userId = req.session.userId;
    const habitId = req.params.id;

    const result = db
        .prepare('UPDATE habits SET archived_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ? AND archived_at IS NULL')
        .run(habitId, userId);

    // hiçbir satır değişmediyse alışkanlık yok ya da başkasının
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Alışkanlık bulunamadı.' });
    }

    return res.status(200).json({ message: 'Alışkanlık arşivlendi.' });
});

// alışkanlığı yapıldı olarak işaretleme
router.post('/:id/logs', requireAuth, (req, res) => {
    const userId = req.session.userId;
    const habitId = req.params.id;
    const amount = req.body.amount;

    // tarih gelmezse bugün sayılır
    const log_date = req.body.log_date || getToday();

    // logs tablosunda kullanıcı bilgisi yok, sahibi habits tablosundan bakılır
    const habit = db.prepare('SELECT id, type FROM habits WHERE id = ? AND user_id = ? AND archived_at IS NULL').get(habitId, userId);

    if(!habit){
        return res.status(404).json({ error: 'Alışkanlık bulunamadı.' });
    }
    
    if(log_date > getToday()){
        return res.status(400).json({ error: 'Gelecek bir tarihe alışkanlık eklenemez.' });
    }

    if (habit.type === 'numeric' && !amount){
        return res.status(400).json({ error: 'Sayısal tipte bir alışkanlığa miktar girilmeli.' });
    }
    
    // o gün zaten işaretliyse yeni satır eklenmez, miktar güncellenir
    const result = db.prepare('INSERT INTO logs (habit_id, log_date, amount) VALUES (?, ?, ?) ON CONFLICT (habit_id, log_date) DO UPDATE SET amount = excluded.amount').run(habitId, log_date, amount);

    return res.status(201).json({habitId: habitId, log_date: log_date, amount: amount});
});

// işareti geri alma
router.delete('/:id/logs/:date', requireAuth, (req, res) => {
    const userId = req.session.userId;
    const habitId = req.params.id;
    const log_date = req.params.date;

    // alışkanlık bu kullanıcının mı
    const habit = db.prepare('SELECT id FROM habits WHERE id = ? AND user_id = ? AND archived_at IS NULL').get(habitId, userId);

    if (!habit) {
        return res.status(404).json({ error: 'Alışkanlık bulunamadı.' });
    }

    const result = db.prepare('DELETE FROM logs WHERE habit_id = ? AND log_date = ?').run(habitId, log_date);

    // silinecek satır yoksa o gün zaten işaretli değil
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    }

    return res.status(200).json({ message: 'İşaret kaldırıldı.' });
});

module.exports = router;