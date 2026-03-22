import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

export default async function uploadPhoto(cacheId, localUri) {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const storageRef = ref(storage, `cache-photos/${cacheId}_${Date.now()}.jpg`);
  await uploadBytes(storageRef, blob);
  const downloadURL = await getDownloadURL(storageRef);
  return downloadURL;
}
