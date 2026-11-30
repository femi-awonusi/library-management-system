import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react';

const ReadingListContext = createContext(null);

const STORAGE_KEY = 'readingList';

function getInitialState() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY);
    return savedList ? JSON.parse(savedList) : [];
  } catch (error) {
    console.error('Unable to load reading list:', error);
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'SET_LIST':
      return action.payload;

    case 'ADD_BOOK':
      if (state.some((book) => book.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];

    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);

    case 'CLEAR_LIST':
      return [];

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialState
  );

  const API_URL = import.meta.env.VITE_API_URL;

  // Load and merge the authenticated user's reading list
  async function syncReadingList() {
    const token = localStorage.getItem('accessToken');

    if (!token) return;

    try {
      const guestList = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      );

      const bookIds = guestList.map((book) => book.id);

      // Merge guest books into the user's backend reading list
      const mergeResponse = await fetch(`${API_URL}/reading-list/merge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookIds }),
      });

      if (!mergeResponse.ok) {
        throw new Error('Unable to merge reading lists');
      }

      const items = await mergeResponse.json();

      dispatch({
        type: 'SET_LIST',
        payload: items.map((item) => item.book),
      });

      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Reading list synchronization failed:', error);
    }
  }

  useEffect(() => {
    syncReadingList();

    // Listen for login or registration in the same browser tab
    window.addEventListener('auth-changed', syncReadingList);

    return () => {
      window.removeEventListener('auth-changed', syncReadingList);
    };
  }, []);

  // Save locally only when the user is a guest
  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    }
  }, [readingList]);

  async function addBook(book) {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      dispatch({ type: 'ADD_BOOK', payload: book });
      return;
    }

    const response = await fetch(`${API_URL}/reading-list`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookId: book.id }),
    });

    if (!response.ok) {
      throw new Error('Unable to add book to reading list');
    }

    const item = await response.json();

    dispatch({ type: 'ADD_BOOK', payload: item.book });
  }

  async function removeBook(bookId) {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      dispatch({ type: 'REMOVE_BOOK', payload: bookId });
      return;
    }

    const response = await fetch(`${API_URL}/reading-list/${bookId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Unable to remove book from reading list');
    }

    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }

  async function clearList() {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      dispatch({ type: 'CLEAR_LIST' });
      return;
    }

    const response = await fetch(`${API_URL}/reading-list`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Unable to clear reading list');
    }

    dispatch({ type: 'CLEAR_LIST' });
  }

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        dispatch,
        addBook,
        removeBook,
        clearList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used within ReadingListProvider'
    );
  }

  return context;
}