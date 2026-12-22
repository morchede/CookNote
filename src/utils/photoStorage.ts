import { copyFile, DocumentDirectoryPath, exists, mkdir, unlink } from '@dr.pogodin/react-native-fs';

// Dossier documents de l'app : conservé après un redémarrage (contrairement au cache de la caméra/galerie).
const PHOTOS_DIR = `${DocumentDirectoryPath}/photos`;
const STORED_PREFIX = 'photo-';

/** URI temporaire (cache de la caméra ou de la galerie) : peut disparaître, ne doit jamais être stockée. */
export function isTemporaryUri(image: string): boolean {
  return image.startsWith('file:') || image.startsWith('content:');
}

/** Nom de fichier d'une photo déjà copiée dans le dossier documents. */
export function isStoredPhoto(image: string): boolean {
  return image.startsWith(STORED_PREFIX);
}

export function buildPhotoFilename(sourceUri: string, now: number = Date.now(), random: number = Math.random()): string {
  const extension = /\.([a-zA-Z0-9]{2,5})(?:\?.*)?$/.exec(sourceUri)?.[1]?.toLowerCase() ?? 'jpg';
  return `${STORED_PREFIX}${now}-${Math.floor(random * 1_000_000)}.${extension}`;
}

/** Reconstruit l'URI d'affichage à partir du nom de fichier stocké. */
export function photoUri(filename: string): string {
  return `file://${PHOTOS_DIR}/${filename}`;
}

/**
 * Valeur à donner à <Image source={{ uri }} /> pour un champ `image` de recette,
 * ou null s'il n'y a rien à afficher (pas de photo, ou image du catalogue).
 */
export function resolveImageUri(image: string): string | null {
  if (image.length === 0) return null;
  if (isTemporaryUri(image)) return image;
  if (isStoredPhoto(image)) return photoUri(image);
  return null;
}

function toFilePath(uri: string): string {
  if (!uri.startsWith('file://')) return uri; // content:// est accepté tel quel par la copie
  const path = uri.slice('file://'.length);
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}

/** Copie une photo temporaire dans le dossier documents et renvoie son nom de fichier stable. */
export async function persistPhoto(tempUri: string): Promise<string> {
  if (isStoredPhoto(tempUri)) return tempUri;
  if (!(await exists(PHOTOS_DIR))) await mkdir(PHOTOS_DIR);
  const filename = buildPhotoFilename(tempUri);
  await copyFile(toFilePath(tempUri), `${PHOTOS_DIR}/${filename}`);
  return filename;
}

/** Supprime le fichier d'une photo stockée (sans effet pour une URI temporaire ou une image du catalogue). */
export async function deletePhoto(image: string): Promise<void> {
  if (!isStoredPhoto(image)) return;
  try {
    const path = `${PHOTOS_DIR}/${image}`;
    if (await exists(path)) await unlink(path);
  } catch {
    // Un fichier déjà absent n'est pas une erreur pour l'utilisateur.
  }
}
