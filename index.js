const { 
    Client, 
    GatewayIntentBits, 
    Collection, 
    REST, 
    Routes 
} = require("discord.js");

const fs = require("fs");
const path = require("path");
const config = require("./config.json");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates
    ]
});

client.commands = new Collection();

function carregarComandos(dir) {
    const arquivos = fs.readdirSync(dir);

    for (const arquivo of arquivos) {
        const caminho = path.join(dir, arquivo);

        if (fs.lstatSync(caminho).isDirectory()) {
            carregarComandos(caminho);
        } else if (arquivo.endsWith(".js")) {
            const comando = require(caminho);
            client.commands.set(comando.data.name, comando);
        }
    }
}

carregarComandos(path.join(__dirname, "commands"));

const rest = new REST({ version: "10" }).setToken(config.token);

async function registrarComandos() {
    const comandosJSON = client.commands.map(cmd => cmd.data.toJSON());
    await rest.put(
        Routes.applicationGuildCommands(config.clientId, config.guildId),
        { body: comandosJSON }
    );
    console.log("✔️ Comandos registrados!");
}

client.on("ready", () => {
    console.log(`🔥 Bot online como ${client.user.tag}`);
    registrarComandos();
});

client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const comando = client.commands.get(interaction.commandName);
    if (!comando) return;

    try {
        await comando.run(interaction, client);
    } catch (err) {
        console.error(err);
        await interaction.reply("❌ Erro ao executar o comando.");
    }
});

client.login(config.token);
