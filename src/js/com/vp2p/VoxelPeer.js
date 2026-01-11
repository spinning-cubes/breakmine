/**
 * VoxelPeer.js: Full WebRTC Peer Connection Manager for Voxel Games
 * Uses ES6 class structure and 'export default' to resolve module errors.
 */

// Default configuration for STUN/TURN servers
const RTC_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        // Add TURN server configuration here for production use!
    ]
};

class VoxelPeer {
    constructor(signalingUrl, onOpen, onMessage, onMovement) {
        this.signaling = new WebSocket(signalingUrl);
        this.pc = new RTCPeerConnection(RTC_CONFIG); 
        this.dataChannelReliable = null; 
        this.dataChannelUnreliable = null; 

        this.onOpen = onOpen;
        this.onMessage = onMessage;
        this.onMovement = onMovement;

        this._setupSignaling();
        this._setupPeerConnection();
    }

    _setupSignaling() {
        this.signaling.onopen = function () {
            console.log('Signaling server connected.');
        };

        this.signaling.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this._handleSignalingMessage(data);
            } catch (e) {
                console.error('Signaling message error:', e);
            }
        };

        this.signaling.onerror = function (error) {
            console.error('Signaling error:', error);
        };
    }

    _setupPeerConnection() {
        this.pc.onicecandidate = (event) => {
            if (event.candidate) {
                this.signaling.send(JSON.stringify({
                    type: 'candidate',
                    candidate: event.candidate
                }));
            }
        };

        this.pc.ondatachannel = (event) => {
            const channel = event.channel;
            console.log('Received data channel:', channel.label);
            
            if (channel.label === 'reliableData') {
                this.dataChannelReliable = channel;
                this._setupDataChannel(channel, this.onMessage, 'Reliable');
            } else if (channel.label === 'unreliableData') {
                this.dataChannelUnreliable = channel;
                this._setupDataChannel(channel, this.onMovement, 'Unreliable');
            }
        };
        
        this.pc.onconnectionstatechange = () => {
            console.log('RTC Connection State:', this.pc.connectionState);
        };
        this.pc.oniceconnectionstatechange = () => {
            console.log('ICE Connection State:', this.pc.iceConnectionState);
        };
    }

    _setupDataChannel(channel, messageHandler, name) {
        channel.onopen = () => {
            console.log(name + ' Data Channel OPENED.');
            // Fire the global onOpen callback once both channels are ready
            if (this.dataChannelReliable && this.dataChannelUnreliable &&
                this.dataChannelReliable.readyState === 'open' &&
                this.dataChannelUnreliable.readyState === 'open') {
                this.onOpen();
            }
        };

        channel.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                messageHandler(message);
            } catch (e) {
                console.error('Error parsing data:', event.data, e);
            }
        };

        channel.onclose = () => {
            console.log(name + ' Data Channel CLOSED.');
        };

        channel.onerror = (error) => {
            console.error(name + ' Data Channel ERROR:', error);
        };
    }

    async _handleSignalingMessage(data) {
        let sdp;

        switch (data.type) {
            case 'client_ready':
                // FIX: Server has confirmed the client is waiting, now send the Offer
                console.log('Client is ready. Initiating WebRTC Offer.');
                this.startHost(); 
                break;

            case 'offer':
                console.log('Received Offer.');
                sdp = new RTCSessionDescription(data.sdp);
                await this.pc.setRemoteDescription(sdp);
                const answer = await this.pc.createAnswer();
                await this.pc.setLocalDescription(answer);
                this.signaling.send(JSON.stringify({
                    type: 'answer',
                    sdp: this.pc.localDescription
                }));
                break;

            case 'answer':
                console.log('Received Answer.');
                sdp = new RTCSessionDescription(data.sdp);
                await this.pc.setRemoteDescription(sdp);
                break;

            case 'candidate':
                if (data.candidate) {
                    try {
                        await this.pc.addIceCandidate(new RTCIceCandidate(data.candidate));
                    } catch (e) {
                        console.error('Error adding received ICE candidate:', e);
                    }
                }
                break;
                
            case 'leave':
                console.warn('Other peer disconnected:', data.message);
                this.pc.close();
                break;

            default:
                console.warn('Unknown signaling message type:', data.type);
        }
    }

    async startHost() {
        this.dataChannelReliable = this.pc.createDataChannel('reliableData', { ordered: true, maxRetransmits: 10 });
        this._setupDataChannel(this.dataChannelReliable, this.onMessage, 'Reliable');

        this.dataChannelUnreliable = this.pc.createDataChannel('unreliableData', { ordered: false, maxRetransmits: 0 });
        this._setupDataChannel(this.dataChannelUnreliable, this.onMovement, 'Unreliable');

        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);
        
        this.signaling.send(JSON.stringify({
            type: 'offer',
            sdp: this.pc.localDescription
        }));
        console.log('Host created and sent Offer.');
    }

    joinClient(roomId) {
        console.log('Client ready to join room:', roomId);
        
        this.signaling.send(JSON.stringify({
            type: 'join',
            room: roomId
        }));
    }

    static requestRoomList(signalingUrl, callback) {
        const tempSignaling = new WebSocket(signalingUrl);
        
        tempSignaling.onopen = function() {
            tempSignaling.send(JSON.stringify({
                type: 'list_rooms'
            }));
            console.log('Requested room list from signaling server.');
        };

        tempSignaling.onmessage = function(event) {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'room_list') {
                    callback(data.rooms);
                    tempSignaling.close(); // Close the temporary connection after receiving the list
                }
            } catch (e) {
                console.error('Error parsing room list data:', e);
            }
        };

        tempSignaling.onerror = function(error) {
            console.error('Error requesting room list:', error);
            callback(null);
            tempSignaling.close();
        };
    }

    static requestRoomList(signalingUrl) {
        return new Promise((resolve, reject) => {
            const tempSignaling = new WebSocket(signalingUrl);
            let timeoutId;

            // Set a timeout for the response (e.g., 5 seconds)
            timeoutId = setTimeout(() => {
                tempSignaling.close();
                console.error("Timeout waiting for room list response.");
                resolve(null); // Resolve with null on timeout
            }, 5000); 

            tempSignaling.onopen = function() {
                tempSignaling.send(JSON.stringify({
                    type: 'list_rooms'
                }));
                console.log('Requested room list from signaling server.');
            };

            tempSignaling.onmessage = function(event) {
                clearTimeout(timeoutId); // Clear the timeout since we got a response
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'room_list') {
                        resolve(data.rooms); // Resolve the promise with the room list
                    } else {
                        resolve(null); // Resolve with null if a message but not the expected type
                    }
                } catch (e) {
                    console.error('Error parsing room list data:', e);
                    resolve(null);
                } finally {
                    tempSignaling.close(); // Close the connection gracefully
                }
            };

            tempSignaling.onerror = function(error) {
                clearTimeout(timeoutId);
                console.error('Error requesting room list:', error);
                resolve(null); // Resolve with null on connection error
                tempSignaling.close();
            };
            
            tempSignaling.onclose = function() {
                // Ensure timeout is cleared if connection closes for other reasons
                clearTimeout(timeoutId);
            };
        });
    }

    sendReliable(data) {
        if (this.dataChannelReliable && this.dataChannelReliable.readyState === 'open') {
            this.dataChannelReliable.send(JSON.stringify(data));
        } else {
            console.warn('Reliable channel not open, dropping message:', data.type);
        }
    }

    sendUnreliable(data) {
        if (this.dataChannelUnreliable && this.dataChannelUnreliable.readyState === 'open') {
            this.dataChannelUnreliable.send(JSON.stringify(data));
        } else {
            // Movement data can often be dropped if channel isn't ready
        }
    }
}

export default VoxelPeer;