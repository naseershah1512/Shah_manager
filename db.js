
const DB_NAME = "SHAH_MANAGER_DB";
const DB_VERSION = 2;

const STORES = [
  "orders",
  "menu",
  "expenses",
  "stock",
  "leftovers",
  "settings",
  "cookingCosts"
];

const ShahDB = {
  db: null,

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        STORES.forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, {
              keyPath: "id",
              autoIncrement: true
            });
          }
        });
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        console.log("SHAH MANAGER Database Ready!");
        resolve(this.db);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  },

  async add(store, data) {
    return this.run(store, "readwrite", (objectStore) =>
      objectStore.add(data)
    );
  },

  async getAll(store) {
    return this.run(store, "readonly", (objectStore) =>
      objectStore.getAll()
    );
  },

  async get(store, id) {
    return this.run(store, "readonly", (objectStore) =>
      objectStore.get(id)
    );
  },

  async update(store, data) {
    return this.run(store, "readwrite", (objectStore) =>
      objectStore.put(data)
    );
  },

  async delete(store, id) {
    return this.run(store, "readwrite", (objectStore) =>
      objectStore.delete(id)
    );
  },

  run(store, mode, action) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Database is not initialized"));
        return;
      }

      const transaction = this.db.transaction(store, mode);
      const objectStore = transaction.objectStore(store);
      const request = action(objectStore);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
};

window.ShahDB = ShahDB;

ShahDB.init().catch((error) => {
  console.error("Database Error:", error);
});
