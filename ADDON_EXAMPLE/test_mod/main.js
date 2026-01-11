(async function() {
    try {
        console.log('Initializing testmod...');

        addonContext.NotificationSystem.registerNotification('modjson', (data) => {            
            if (!addonContext.minecraft.isSingleplayer() && !addonContext.isServerSide()) {
                addonContext.ServerApi.sendJson({msg: 'ping'});
                addonContext.minecraft.addMessageToChat(`server sent: ${data}`);
            } else if (!addonContext.minecraft.isSingleplayer() && addonContext.isServerSide()) {
                addonContext.ServerApi.clients.forEach(client => {
                    addonContext.ClientApi.sendJson(client, {msg: 'pinged!'});
                    console.log('client sent ', data);
                });
            }
        });

        console.log('testmod events registered');
    } catch (err) {
        console.error('Failed to load:', err);
    }
})();