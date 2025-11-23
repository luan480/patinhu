const { createAudioPlayer } = require("@discordjs/voice");

module.exports = {
    player: createAudioPlayer(),
    connection: null,
    queue: [],
    lastInteraction: null
};
