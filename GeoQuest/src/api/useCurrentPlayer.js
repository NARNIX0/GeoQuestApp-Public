import { useStore } from './useStore';
import { STORAGE_KEYS } from './constants';

export default function useCurrentPlayer() {
  const [currentPlayer] = useStore(STORAGE_KEYS.CURRENT_PLAYER);
  return currentPlayer ?? null;
}
