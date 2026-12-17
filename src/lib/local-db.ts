import { createStarterDataset } from "./placeholders";
import type { Artwork, ExhibitionWing } from "./types";

const DB_NAME = "photocollect-local-v1";
const DB_VERSION = 1;
const STORE_WINGS = "wings";
const STORE_ARTWORKS = "artworks";
const STORE_BLOBS = "blobs";
const STORE_META = "meta";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_WINGS)) {
        db.createObjectStore(STORE_WINGS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_ARTWORKS)) {
        db.createObjectStore(STORE_ARTWORKS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS);
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Gagal membuka penyimpanan lokal browser."));
  });
}

function txPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function waitTx(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transaksi penyimpanan lokal dibatalkan."));
  });
}

export async function loadLocalMuseum(): Promise<{
  wings: ExhibitionWing[];
  artworks: Artwork[];
  objectUrls: string[];
}> {
  const db = await openDb();

  const metaTx = db.transaction(STORE_META, "readonly");
  const seeded = await txPromise(metaTx.objectStore(STORE_META).get("seeded"));

  if (!seeded) {
    const starter = createStarterDataset();
    const seedTx = db.transaction([STORE_WINGS, STORE_ARTWORKS, STORE_META], "readwrite");
    const wingStore = seedTx.objectStore(STORE_WINGS);
    const artStore = seedTx.objectStore(STORE_ARTWORKS);
    starter.wings.forEach((w) => wingStore.put(w));
    starter.artworks.forEach((a) => artStore.put(a));
    seedTx.objectStore(STORE_META).put(true, "seeded");
    await waitTx(seedTx);
  }

  const readTx = db.transaction([STORE_WINGS, STORE_ARTWORKS, STORE_BLOBS], "readonly");
  const [wingsRaw, artworksRaw] = await Promise.all([
    txPromise<ExhibitionWing[]>(readTx.objectStore(STORE_WINGS).getAll()),
    txPromise<Artwork[]>(readTx.objectStore(STORE_ARTWORKS).getAll()),
  ]);

  const blobStore = readTx.objectStore(STORE_BLOBS);
  const objectUrls: string[] = [];

  const artworks = await Promise.all(
    artworksRaw.map(async (art) => {
      if (art.storagePath.startsWith("local-blob:")) {
        const blob = await txPromise<Blob | undefined>(blobStore.get(art.id));
        if (blob) {
          const url = URL.createObjectURL(blob);
          objectUrls.push(url);
          return { ...art, imageUrl: url };
        }
      }
      return art;
    })
  );

  wingsRaw.sort((a, b) => a.displayOrder - b.displayOrder || a.createdAt.localeCompare(b.createdAt));
  artworks.sort((a, b) => a.displayOrder - b.displayOrder || a.createdAt.localeCompare(b.createdAt));

  db.close();
  return { wings: wingsRaw, artworks, objectUrls };
}

export async function putLocalWing(wing: ExhibitionWing): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_WINGS, "readwrite");
  tx.objectStore(STORE_WINGS).put(wing);
  await waitTx(tx);
  db.close();
}

export async function deleteLocalWing(wingId: string, artworkIds: string[]): Promise<void> {
  const db = await openDb();
  const tx = db.transaction([STORE_WINGS, STORE_ARTWORKS, STORE_BLOBS], "readwrite");
  tx.objectStore(STORE_WINGS).delete(wingId);
  const artStore = tx.objectStore(STORE_ARTWORKS);
  const blobStore = tx.objectStore(STORE_BLOBS);
  for (const id of artworkIds) {
    artStore.delete(id);
    blobStore.delete(id);
  }
  await waitTx(tx);
  db.close();
}

export async function putLocalArtwork(artwork: Artwork, blob?: Blob): Promise<void> {
  const db = await openDb();
  const stores = blob ? [STORE_ARTWORKS, STORE_BLOBS] : [STORE_ARTWORKS];
  const tx = db.transaction(stores, "readwrite");
  const record: Artwork = blob
    ? { ...artwork, imageUrl: "" }
    : artwork;
  tx.objectStore(STORE_ARTWORKS).put(record);
  if (blob) {
    tx.objectStore(STORE_BLOBS).put(blob, artwork.id);
  }
  await waitTx(tx);
  db.close();
}

export async function deleteLocalArtwork(artworkId: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction([STORE_ARTWORKS, STORE_BLOBS], "readwrite");
  tx.objectStore(STORE_ARTWORKS).delete(artworkId);
  tx.objectStore(STORE_BLOBS).delete(artworkId);
  await waitTx(tx);
  db.close();
}
