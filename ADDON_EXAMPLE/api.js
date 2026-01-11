if (!addonContext.minecraft.isSingleplayer() && !addonContext.isServerSide()) {
    addonContext.ServerApi.sendJson({});
} else if (!addonContext.minecraft.isSingleplayer() && addonContext.isServerSide()) {
    addonContext.ServerApi.clients.forEach(client => {
        addonContext.ClientApi.sendJson(client, {});
    });
}