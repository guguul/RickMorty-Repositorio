const API_BASE = 'https://rickandmortyapi.com/api';

class ApiService {
    static async fetchCharacters(page = 1) {
        try {
            const response = await fetch(`${API_BASE}/character?page=${page}`);
            const data = await response.json();
            return this.applyLocalEdits(data.results, 'editedCharacters');
        } catch (error) {
            console.error('Error fetching characters:', error);
            // Si falla por offline, intentar recuperar de localStorage
            return this.applyLocalEdits([], 'editedCharacters');
        }
    }

    static async fetchEpisodes(page = 1) {
        try {
            const response = await fetch(`${API_BASE}/episode?page=${page}`);
            const data = await response.json();
            return this.applyLocalEdits(data.results, 'editedEpisodes');
        } catch (error) {
            console.error('Error fetching episodes:', error);
            return this.applyLocalEdits([], 'editedEpisodes');
        }
    }

    static async searchCharacters(name) {
        try {
            const response = await fetch(`${API_BASE}/character/?name=${name}`);
            const data = await response.json();
            return this.applyLocalEdits(data.results || [], 'editedCharacters');
        } catch (error) {
            return [];
        }
    }

    static async searchEpisodes(name) {
        try {
            const response = await fetch(`${API_BASE}/episode/?name=${name}`);
            const data = await response.json();
            return this.applyLocalEdits(data.results || [], 'editedEpisodes');
        } catch (error) {
            return [];
        }
    }

    static applyLocalEdits(apiResults, storageKey) {
        const edits = JSON.parse(localStorage.getItem(storageKey)) || {};
        return apiResults.map(item => {
            if (edits[item.id]) {
                return { ...item, ...edits[item.id] };
            }
            return item;
        });
    }

    static saveLocalEdit(type, id, newData) {
        const storageKey = type === 'character' ? 'editedCharacters' : 'editedEpisodes';
        const edits = JSON.parse(localStorage.getItem(storageKey)) || {};
        edits[id] = { ...(edits[id] || {}), ...newData };
        localStorage.setItem(storageKey, JSON.stringify(edits));
    }
}

window.ApiService = ApiService;
