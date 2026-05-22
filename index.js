const mineflayer = require('mineflayer');
const { Telegraf } = require('telegraf');
const http = require('http');

// ================= [ إعدادات البوت ] =================
const CONFIG = {
    mcHost: '46.224.46.226',           // الآي بي الخاص بسيرفرك
    mcPort: 25661,                     // البورت الخاص بسيرفرك
    mcUsername: 'MyAFKServerBot',      // اسم البوت داخل اللعبة
    mcVersion: '1.21.4',               // إصدار السيرفر
    tgToken: '858720460:AAG2D0w1BB7KhS4t_ambkbZqKczpC19BE1U', // توكن التلغرام من BotFather
    tgChatId: '8288001731'             // الـ ID الخاص بحسابك في تلغرام
};
// ====================================================

const tgBot = new Telegraf(CONFIG.tgToken);

function startBot() {
    const bot = mineflayer.createBot({
        host: CONFIG.mcHost,
        port: CONFIG.mcPort,
        username: CONFIG.mcUsername,
        version: CONFIG.mcVersion
    });

    bot.once('spawn', () => {
        console.log('Bot connected to Minecraft!');
        tgBot.telegram.sendMessage(CONFIG.tgChatId, '🤖 بوت ماينكرافت متصل الآن وجاري المراقبة منعاً للـ AFK!');
        
        // نظام Anti-AFK (حركة خفيفة كل 20 ثانية لمنع الطرد)
        setInterval(() => {
            if (bot.entity) {
                bot.setControlState('jump', true);
                setTimeout(() => bot.setControlState('jump', false), 500);
            }
        }, 20000);
    });

    // تحويل شات اللعبة إلى تلغرام
    bot.on('chat', (username, message) => {
        if (username === bot.username) return;
        tgBot.telegram.sendMessage(CONFIG.tgChatId, `💬 [${username}]: ${message}`);
    });

    // إعادة الاتصال التلقائي عند الطرد أو الفصل
    bot.on('end', (reason) => {
        console.log(`Disconnected: ${reason}`);
        tgBot.telegram.sendMessage(CONFIG.tgChatId, `⚠️ انفصل البوت! السبب: ${reason}. جاري إعادة الاتصال تلقائياً خلال 10 ثوانٍ...`);
        setTimeout(startBot, 10000);
    });

    bot.on('error', (err) => console.error(err));
}

// تشغيل البوت
startBot();
tgBot.launch();

// سيرفر الويب الإلزامي لمنصة Render لمنع إغلاق البوت تلقائياً
http.createServer((req, res) => {
   res.write("Bot is alive!");
   res.end();
}).listen(process.env.PORT || 3000);
