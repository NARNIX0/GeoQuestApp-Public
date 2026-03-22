import { useStore } from './useStore';

export default function useCurrentPlayer() {
  const [selectedUser] = useStore('selectedUser');
  return selectedUser ?? null;
}
