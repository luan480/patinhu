const { SlashCommandBuilder } = require("discord.js");
const data = require("./play_data");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("stop")
        .setDescription("Para tudo e sai do canal"),

    async run(interaction) {
        data.player.stop();
        if (data.connection) data.connection.destroy();
        data.connection = null;
        data.queue = [];

        await interaction.reply("🛑 Reprodução parada e desconectado!");
    }
};
