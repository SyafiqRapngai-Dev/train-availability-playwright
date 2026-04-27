import 'dotenv/config'

(async () => {
    const botToken = process.env.BOT_API_TOKEN


    if (!botToken) throw new Error("Telegram bot token not found")

    const timeslots = process.env.AVAILABLE_TIMESLOTS

    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            chat_id: process.env.BOT_CHAT_ID,
            text: `Slots available: ${timeslots ?? 'unknown'}`
        })
    })
})()
