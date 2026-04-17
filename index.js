require('dotenv').config();
console.log("Tu token es: " + process.env.TOKEN);
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const fetch = require('node-fetch');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMembers
  ]
});

// CONFIGURACIÓN - Pon tus datos aquí
const TOKEN = process.env.TOKEN;
const CHANNEL_ID = "1494691980087918816";
let users = [{ id: 2537466810, name: "K21_Sebasusan" }];
let lastStatus = {};

async function checkStatus() {
  try {
    const ids = users.map(u => u.id);
    const res = await fetch("https://presence.roblox.com/v1/presence/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userIds: ids })
    });
    const data = await res.json();
    const channel = await client.channels.fetch(CHANNEL_ID);

    for (const user of data.userPresences) {
      const old = lastStatus[user.userId];
      const current = user.userPresenceType;

      if (old !== current) {
        const isOnline = current === 2;
        
        // Obtener la foto del avatar
        const thumbRes = await fetch(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${user.userId}&size=150x150&format=Png&isCircular=false`);
        const thumbData = await thumbRes.json();
        const avatarUrl = thumbData.data && thumbData.data[0] ? thumbData.data[0].imageUrl : "";

        const embed = new EmbedBuilder()
          .setAuthor({ name: users.find(u => u.id === user.userId).name, iconURL: avatarUrl })
          .setThumbnail(avatarUrl)
          .setDescription(isOnline ? "🟢 **¡Ya está en línea!**" : "🔴 **Se ha desconectado**")
          .setColor(isOnline ? "Green" : "Red")
          .setTimestamp()
          .setFooter({ text: "Roblox Tracker • Siam System" });

        await channel.send({ embeds: [embed] });
      }
      lastStatus[user.userId] = current;
    }
  } catch (err) {
    console.log("Error en la revisión, reintentando...");
  }
}

client.once("ready", () => {
  console.log(`Bot listo como ${client.user.tag}`);
  // Primera revisión al encender
  checkStatus();
  // Revisar cada 30 segundos
  setInterval(checkStatus, 30000);
});

client.login(TOKEN);