import { SavedRecord } from '../types';

const DB_NAME = 'VoiceAuthDB';
const DB_VERSION = 5;

/* --- Fallback Storage System --- */
let IS_FALLBACK_MODE = false;
const MEM_RECORDS: SavedRecord[] = [];
const MEM_USERS: Record<string, string> = {};

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (IS_FALLBACK_MODE) {
      reject(new Error("FALLBACK_MODE"));
      return;
    }

    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = () => {
        console.warn("IndexedDB init failed, switching to fallback mode.", request.error);
        IS_FALLBACK_MODE = true;
        reject(request.error);
      };

      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains('records')) {
          const store = db.createObjectStore('records', { keyPath: 'id', autoIncrement: true });
          store.createIndex('username', 'username', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'username' });
        }
      };
    } catch (e) {
      console.warn("IndexedDB init threw error, switching to fallback mode.", e);
      IS_FALLBACK_MODE = true;
      reject(e);
    }
  });
};

export const StorageService = {
  async saveRecord(record: Omit<SavedRecord, 'id'>): Promise<number> {
    try {
      const db = await initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['records'], 'readwrite');
        const store = transaction.objectStore('records');
        const request = store.add(record);
        request.onsuccess = () => resolve(request.result as number);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      // Fallback: Memory Only
      const id = Date.now();
      MEM_RECORDS.push({ ...record, id });
      return id;
    }
  },

  async getUserRecords(username: string): Promise<SavedRecord[]> {
    try {
      const db = await initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['records'], 'readonly');
        const store = transaction.objectStore('records');
        const index = store.index('username');
        const request = index.getAll(username);
        
        request.onsuccess = () => {
          const records = (request.result as SavedRecord[]).sort((a, b) => b.timestamp - a.timestamp);
          resolve(records);
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      // Fallback: Memory Only
      return MEM_RECORDS.filter(r => r.username === username).sort((a, b) => b.timestamp - a.timestamp);
    }
  },

  async deleteRecord(id: number): Promise<void> {
    try {
      const db = await initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['records'], 'readwrite');
        const store = transaction.objectStore('records');
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      // Fallback: Memory Only
      const idx = MEM_RECORDS.findIndex(r => r.id === id);
      if (idx !== -1) MEM_RECORDS.splice(idx, 1);
    }
  },

  async registerUser(username: string, password: string): Promise<void> {
    try {
      const db = await initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['users'], 'readwrite');
        const store = transaction.objectStore('users');
        
        const checkRequest = store.get(username);
        checkRequest.onsuccess = () => {
          if (checkRequest.result) {
            reject(new Error("Username already exists."));
            return;
          }
          const addRequest = store.add({ username, password });
          addRequest.onsuccess = () => resolve();
          addRequest.onerror = () => reject(addRequest.error);
        };
        checkRequest.onerror = () => reject(checkRequest.error);
      });
    } catch (error) {
      // Fallback: Memory Only
      if (MEM_USERS[username]) {
        throw new Error("Username already exists.");
      }
      MEM_USERS[username] = password;
    }
  },

  async loginUser(username: string, password: string): Promise<void> {
    try {
      const db = await initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['users'], 'readonly');
        const store = transaction.objectStore('users');
        const request = store.get(username);
        
        request.onsuccess = () => {
          const user = request.result;
          if (!user || user.password !== password) {
            reject(new Error("Invalid username or password"));
          } else {
            resolve();
          }
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      // Fallback: Memory Only
      if (MEM_USERS[username] !== password) {
        throw new Error("Invalid username or password");
      }
    }
  }
};