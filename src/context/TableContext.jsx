import { createContext, useContext, useReducer, useCallback } from 'react';
import { generateData } from '../utils/generateData';

const TableContext = createContext(null);

const initialState = {
  rows: generateData(10000),
  editingRowId: null,
  draftValues: {},
  history: {}, // rowId -> original values before edit
  unsavedIds: new Set(),
};

function reducer(state, action) {
  switch (action.type) {
    case 'START_EDIT': {
      const row = state.rows.find(r => r.id === action.id);
      return {
        ...state,
        editingRowId: action.id,
        draftValues: { ...row },
        history: { ...state.history, [action.id]: row },
      };
    }
    case 'CHANGE_DRAFT':
      return {
        ...state,
        draftValues: { ...state.draftValues, [action.key]: action.value },
      };
    case 'SAVE_ROW': {
      const newUnsaved = new Set(state.unsavedIds);
      newUnsaved.add(state.editingRowId);
      return {
        ...state,
        rows: state.rows.map(r => r.id === state.editingRowId ? { ...state.draftValues } : r),
        editingRowId: null,
        draftValues: {},
        unsavedIds: newUnsaved,
      };
    }
    case 'CANCEL_EDIT':
      return { ...state, editingRowId: null, draftValues: {} };
    case 'UNDO_ROW': {
      const original = state.history[action.id];
      if (!original) return state;
      const newUnsaved = new Set(state.unsavedIds);
      newUnsaved.delete(action.id);
      const newHistory = { ...state.history };
      delete newHistory[action.id];
      return {
        ...state,
        rows: state.rows.map(r => r.id === action.id ? original : r),
        unsavedIds: newUnsaved,
        history: newHistory,
      };
    }
    case 'COMMIT_ALL':
      return { ...state, unsavedIds: new Set(), history: {} };
    default:
      return state;
  }
}

export function TableProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const startEdit = useCallback(id => dispatch({ type: 'START_EDIT', id }), []);
  const changeDraft = useCallback((key, value) => dispatch({ type: 'CHANGE_DRAFT', key, value }), []);
  const saveRow = useCallback(() => dispatch({ type: 'SAVE_ROW' }), []);
  const cancelEdit = useCallback(() => dispatch({ type: 'CANCEL_EDIT' }), []);
  const undoRow = useCallback(id => dispatch({ type: 'UNDO_ROW', id }), []);
  const commitAll = useCallback(() => dispatch({ type: 'COMMIT_ALL' }), []);

  return (
    <TableContext.Provider value={{ state, startEdit, changeDraft, saveRow, cancelEdit, undoRow, commitAll }}>
      {children}
    </TableContext.Provider>
  );
}

export const useTableContext = () => useContext(TableContext);
