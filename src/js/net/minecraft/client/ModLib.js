const API_BASE_URL = 'http://147.185.221.22:56656';
const TOKEN_STORAGE_KEY = 'authToken';

export class ModLibInfo {
    static VERSION = "1.1.0";
    static NAME = "Modforge";
    
    constructor() {
        //
    }
}

function getAuthToken() {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Search for approved mods by name.
 * @param {string} query - The search term.
 */
export async function searchMods(query = '') {
    const url = `${API_BASE_URL}/api/mod/search?q=${encodeURIComponent(query)}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Server error: ${response.status}`);
        return data;
    } catch (error) {
        console.error("Mod Search Failed:", error);
        throw new Error(`Failed to retrieve mods: ${error.message}`);
    }
}

/**
 * Admin only: Fetches all mods currently in the 'pending' state.
 */
export async function getPendingMods() {
    const token = getAuthToken();
    if (!token) throw new Error("Authentication required");

    try {
        const response = await fetch(`${API_BASE_URL}/api/mod/pending`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Server error: ${response.status}`);
        return data;
    } catch (error) {
        throw new Error(`Failed to fetch pending mods: ${error.message}`);
    }
}

/**
 * Upload a mod file (JMF) with metadata.
 */
export async function uploadMod(name, version, description, file) {
    const token = getAuthToken();
    if (!token) throw new Error("You must be logged in to upload mods");

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('version', version);
    formData.append('description', description);

    try {
        const response = await fetch(`${API_BASE_URL}/api/mod/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Server error: ${response.status}`);
        return data;
    } catch (error) {
        throw new Error(`Failed to upload mod: ${error.message}`);
    }
}

/**
 * Admin function to approve or reject a mod.
 */
export async function adminConfirmMod(modId, action) {
    const token = getAuthToken();
    if (!token) throw new Error("Authentication required");

    const url = `${API_BASE_URL}/api/mod/admin_confirm`;
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ mod_id: modId, action: action })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Server error: ${response.status}`);
        return data;
    } catch (error) {
        throw new Error(`Moderation action failed: ${error.message}`);
    }
}

/**
 * Returns the direct download URL for a specific mod version.
 */
export function getModDownloadUrl(name, version) {
    return `${API_BASE_URL}/api/mod/download/${encodeURIComponent(version)}/${encodeURIComponent(name)}`;
}