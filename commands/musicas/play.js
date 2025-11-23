const { SlashCommandBuilder } = require("discord.js");
const { 
    joinVoiceChannel,
    createAudioResource,
    AudioPlayerStatus
} = require("@discordjs/voice");

const play = require("play-dl");
const data = require("./play_data");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("play")
        .setDescription("Toca uma música do YouTube")
        .addStringOption(opt =>
            opt.setName("música")
                .setDescription("Nome ou link")
                .setRequired(true)
        ),

    async run(interaction) {
        const música = interaction.options.getString("música");
        data.queue.push(música);
        data.lastInteraction = interaction;

        const canal = interaction.member.voice.channel;
        if (!canal) return interaction.reply("❌ Entre em um canal de voz!");

        if (!data.connection) {
            data.connection = joinVoiceChannel({
                channelId: canal.id,
                guildId: interaction.guild.id,
                adapterCreator: interaction.guild.voiceAdapterCreator
            });

            data.connection.subscribe(data.player);
        }

        await interaction.reply(`🎶 Adicionado à fila: **${música}**`);

        if (data.player.state.status === AudioPlayerStatus.Idle) {
            tocar(interaction);
        }
    }
};

async function tocar(interaction) {
    if (!data.queue.length) return;

    const música = data.queue[0];
    const info = await play.search(música, { limit: 1 });
    const url = info[0].url;

    const stream = await play.stream(url);
    const resource = createAudioResource(stream.stream, { inputType: stream.type });

    data.player.play(resource);
    interaction.channel.send(`▶️ Tocando agora: **${info[0].title}**`);
}

data.player.on(AudioPlayerStatus.Idle, () => {
    data.queue.shift();
    if (data.queue.length > 0) tocar(data.lastInteraction);
});
