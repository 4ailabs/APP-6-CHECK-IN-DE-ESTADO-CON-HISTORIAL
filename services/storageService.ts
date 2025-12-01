import { CheckIn } from '../types';
import { STORAGE_KEY } from '../constants';

export const getCheckIns = (): CheckIn[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading check-ins', error);
    return [];
  }
};

export const saveCheckIn = (checkIn: CheckIn): CheckIn[] => {
  try {
    const current = getCheckIns();
    const updated = [checkIn, ...current];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error saving check-in', error);
    return [];
  }
};

export const deleteCheckIn = (id: number): CheckIn[] => {
  try {
    const current = getCheckIns();
    const updated = current.filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error deleting check-in', error);
    return [];
  }
};

export const exportData = () => {
  const data = getCheckIns();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", "neurocheck_export.json");
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
};
