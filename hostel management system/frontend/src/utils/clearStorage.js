// Utility to clear corrupted localStorage data
export const clearCorruptedStorage = () => {
  try {
    const token = localStorage.getItem('token');
    
    // Check for corrupted tokens
    if (token === 'null' || token === 'undefined' || token === '' || token === 'false') {
      console.log('Clearing corrupted token from localStorage');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return true;
    }
    
    // Check for malformed JWT tokens
    if (token && typeof token === 'string') {
      const parts = token.split('.');
      if (parts.length !== 3) {
        console.log('Clearing malformed JWT token from localStorage');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error('Error checking localStorage:', error);
    localStorage.clear();
    return true;
  }
};

// Clear all auth-related data
export const clearAuthStorage = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  console.log('Auth storage cleared');
};
