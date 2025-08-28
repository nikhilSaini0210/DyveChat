// Set an item in localStorage
export const setLocalStorageItem =  async (key, value) => {
    try {
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (error) {
      console.error("Error setting localStorage item:", error);
    }
  };
  
  // Get an item from localStorage
  export const getLocalStorageItem = async (key) => {
    try {
      const serializedValue = localStorage.getItem(key);
      return serializedValue ? JSON.parse(serializedValue) : null;
    } catch (error) {
      console.error("Error getting localStorage item:", error);
      return null;
    }
  };
  
  // Remove an item from localStorage
  export const removeLocalStorageItem = async (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing localStorage item:", error);
    }
  };