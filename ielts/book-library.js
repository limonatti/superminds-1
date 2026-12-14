const cacheName = 'asya-complete-ielts';
const magic = 'ASYABK1\n';
const decoder = new TextDecoder('utf-8', { fatal: true });
const validAsset = /^(?:(?:sb|wb|tb)\/[0-9]{3}\.webp|audio\/(?:sb|wb|tb)-[0-9]{2,3}\.mp3)$/;
const types = { '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let temporaryLibrary;

function validate(manifest) {
  if (!manifest || typeof manifest.title !== 'string' || !Array.isArray(manifest.books) || !manifest.books.length) {
    throw new Error('Не удалось прочитать оглавление.');
  }
  const seen = new Set();
  for (const book of manifest.books) {
    if (!['sb', 'wb', 'tb'].includes(book.id) || seen.has(book.id) ||
        typeof book.title !== 'string' || !Array.isArray(book.pages) || !book.pages.length ||
        !Array.isArray(book.sections) || !Array.isArray(book.tracks)) {
      throw new Error('Некорректное описание книги.');
    }
    seen.add(book.id);
    for (const page of book.pages) {
      if (!validAsset.test(page.asset) || !Array.isArray(page.exercises)) {
        throw new Error('В оглавлении есть некорректная страница.');
      }
    }
    for (const track of book.tracks) {
      if (!validAsset.test(track.asset)) throw new Error('В оглавлении есть некорректный аудиотрек.');
    }
  }
  return manifest;
}

function openCache() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(cacheName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function useCache(mode, operation) {
  const db = await openCache();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('files', mode);
      const request = operation(transaction.objectStore('files'));
      transaction.oncomplete = () => resolve(request?.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

async function unpack(file) {
  if (!(file instanceof Blob) || file.size < 13) throw new Error('Выберите файл книги .asyabook.');
  const header = await file.slice(0, 12).arrayBuffer();
  if (decoder.decode(header.slice(0, 8)) !== magic) throw new Error('Выберите файл книги .asyabook.');
  const indexSize = new DataView(header).getUint32(8, true);
  const assetStart = 12 + indexSize;
  if (!indexSize || indexSize > 8 * 1024 * 1024 || assetStart > file.size) {
    throw new Error('Оглавление файла повреждено.');
  }
  const { manifest, entries } = JSON.parse(decoder.decode(await file.slice(12, assetStart).arrayBuffer()));
  validate(manifest);
  const paths = manifest.books.flatMap(book => [...book.pages, ...book.tracks].map(item => item.asset));
  for (const path of paths) {
    const pair = entries?.[path];
    if (!Array.isArray(pair) || pair.length !== 2) throw new Error('В файле отсутствуют материалы книги.');
    const [offset, size] = pair;
    if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) ||
        offset < 0 || size <= 0 || offset + size > file.size - assetStart) {
      throw new Error('В файле повреждены материалы книги.');
    }
  }
  return {
    owner: 'local',
    source: 'local',
    manifest,
    async asset(path) {
      const pair = validAsset.test(path) && entries[path];
      if (!pair) return null;
      const [offset, size] = pair;
      return file.slice(assetStart + offset, assetStart + offset + size, types[path.slice(path.lastIndexOf('.'))]);
    }
  };
}

export async function getLibrary() {
  try {
    const owner = (await window.SM?.presentationSession())?.id;
    if (owner) {
      const manifestFile = await window.SM.readIeltsBookAsset('manifest-v2.json', owner)
        || await window.SM.readIeltsBookAsset('manifest.json', owner);
      if (manifestFile) {
        return {
          owner,
          source: 'account',
          manifest: validate(JSON.parse(await manifestFile.text())),
          asset: path => validAsset.test(path) ? window.SM.readIeltsBookAsset(path, owner) : null
        };
      }
    }
  } catch {
    // If the account is unavailable, the reader can still open an imported copy.
  }
  if (temporaryLibrary) return temporaryLibrary;
  try {
    const file = await useCache('readonly', store => store.get('complete'));
    return file ? await unpack(file) : null;
  } catch {
    return null;
  }
}

export async function importLibrary(file) {
  const library = await unpack(file);
  temporaryLibrary = library;
  try {
    await useCache('readwrite', store => store.put(file, 'complete'));
  } catch {
    library.temporary = true;
  }
  return library;
}

export async function removeLibrary() {
  temporaryLibrary = null;
  await useCache('readwrite', store => store.delete('complete')).catch(() => {});
}

export function watchLibraryAccess(callback) {
  let ready = false;
  let previous;
  return window.SM?.watchPresentationAuth(user => {
    const current = user?.id ?? null;
    if (ready && current !== previous) callback();
    ready = true;
    previous = current;
  }) ?? (() => {});
}
