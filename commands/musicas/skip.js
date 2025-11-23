const { SlashCommandBuilder } = require("discord.js");
const data = require("./play_data");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("skip")
        .setDescription("Pula a música atual"),

    async run(interaction) {
        data.player.stop();
        await interaction.reply("⏭️ Música pulada!");
    }
};
