import { useState, useMemo, useCallback, useEffect } from 'react';
import { List, AutoSizer } from 'react-virtualized';
import 'react-virtualized/styles.css';
import {
  Box, Paper, TablePagination, IconButton, Tooltip,
  Typography, Stack, Chip, TableSortLabel,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import UndoIcon from '@mui/icons-material/Undo';

import { COLUMNS } from '../../utils/generateData';
import { exportToCSV } from '../../utils/exportCSV';
import { useTableContext } from '../../context/TableContext';
import EditableCell from './EditableCell';
import TableToolbar from './TableToolbar';

const ROW_HEIGHT = 52;
const HEADER_HEIGHT = 48;

export default function DataTable() {
  const { state, startEdit, changeDraft, saveRow, cancelEdit, undoRow, commitAll } = useTableContext();
  const { rows, editingRowId, draftValues, unsavedIds, history } = state;

  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({ key: 'id', dir: 'asc' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  useEffect(() => {
    const handler = e => {
      if (unsavedIds.size > 0) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [unsavedIds]);

  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(0);
  }, []);

  const clearFilters = useCallback(() => { setFilters({}); setPage(0); }, []);

  const handleSort = useCallback((key) => {
    setSort(prev => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }));
  }, []);

  const filtered = useMemo(() => {
    let data = rows;
    Object.entries(filters).forEach(([key, val]) => {
      if (!val) return;
      const lower = val.toLowerCase();
      data = data.filter(row => String(row[key]).toLowerCase().includes(lower));
    });
    return data;
  }, [rows, filters]);

  const sorted = useMemo(() => {
    const { key, dir } = sort;
    return [...filtered].sort((a, b) => {
      const av = a[key], bv = b[key];
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return dir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sort]);

  const paginated = useMemo(
    () => sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [sorted, page, rowsPerPage]
  );

  const totalWidth = COLUMNS.reduce((a, c) => a + c.width, 0) + 100;

  const rowRenderer = useCallback(({ index, key, style }) => {
    const row = paginated[index];
    if (!row) return null;
    const isEditing = editingRowId === row.id;
    const isUnsaved = unsavedIds.has(row.id);
    const canUndo = !!history[row.id];
    return (
      <Box
        key={key}
        style={style}
        sx={{
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: isEditing ? 'action.selected' : isUnsaved ? '#fff8e1' : index % 2 === 0 ? 'background.paper' : 'grey.50',
          '&:hover': { bgcolor: isEditing ? 'action.selected' : 'action.hover' },
          minWidth: totalWidth,
          boxSizing: 'border-box',
        }}
      >
        {COLUMNS.map((col) => (
          <Box key={col.key} sx={{ width: col.width, flexShrink: 0, px: 1, overflow: 'hidden' }}>
            {col.editable && isEditing ? (
              <EditableCell
                value={draftValues[col.key]}
                type={col.type}
                isEditing
                onChange={val => changeDraft(col.key, val)}
              />
            ) : (
              <Typography variant="body2" noWrap sx={{ px: 0.5 }}>
                {row[col.key]}
              </Typography>
            )}
          </Box>
        ))}
        <Box sx={{ width: 100, flexShrink: 0, display: 'flex', justifyContent: 'center', gap: 0.5 }}>
          {isEditing ? (
            <>
              <Tooltip title="Save"><IconButton size="small" color="success" onClick={saveRow}><CheckIcon fontSize="small" /></IconButton></Tooltip>
              <Tooltip title="Cancel"><IconButton size="small" color="error" onClick={cancelEdit}><CloseIcon fontSize="small" /></IconButton></Tooltip>
            </>
          ) : (
            <>
              <Tooltip title="Edit"><IconButton size="small" onClick={() => startEdit(row.id)} disabled={!!editingRowId}><EditIcon fontSize="small" /></IconButton></Tooltip>
              {canUndo && <Tooltip title="Undo"><IconButton size="small" color="warning" onClick={() => undoRow(row.id)}><UndoIcon fontSize="small" /></IconButton></Tooltip>}
            </>
          )}
        </Box>
      </Box>
    );
  }, [paginated, editingRowId, draftValues, unsavedIds, history, saveRow, cancelEdit, startEdit, undoRow, changeDraft, totalWidth]);

  return (
    <Paper elevation={2} sx={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <TableToolbar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
        unsavedCount={unsavedIds.size}
        onExport={() => exportToCSV(sorted, COLUMNS)}
        onCommitAll={commitAll}
        columns={COLUMNS}
      />

      {/* Header */}
      <Box sx={{ overflowX: 'auto', flexShrink: 0, bgcolor: 'grey.100', borderBottom: '2px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', height: HEADER_HEIGHT, minWidth: totalWidth }}>
          {COLUMNS.map(col => (
            <Box key={col.key} sx={{ width: col.width, flexShrink: 0, px: 1 }}>
              <TableSortLabel
                active={sort.key === col.key}
                direction={sort.key === col.key ? sort.dir : 'asc'}
                onClick={() => handleSort(col.key)}
              >
                <Typography variant="subtitle2" fontWeight={700}>{col.label}</Typography>
              </TableSortLabel>
            </Box>
          ))}
          <Box sx={{ width: 100, flexShrink: 0, px: 1 }}>
            <Typography variant="subtitle2" fontWeight={700}>Actions</Typography>
          </Box>
        </Box>
      </Box>

      {/* Virtual Body */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <AutoSizer>
          {({ height, width }) => (
            <List
              height={height}
              width={width}
              rowCount={paginated.length}
              rowHeight={ROW_HEIGHT}
              rowRenderer={rowRenderer}
              overscanRowCount={10}
            />
          )}
        </AutoSizer>
      </Box>

      {/* Footer */}
      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" color="text.secondary">
            {filtered.length.toLocaleString()} rows
          </Typography>
          {Object.values(filters).some(Boolean) && (
            <Chip label="Filtered" size="small" color="info" />
          )}
        </Stack>
        <TablePagination
          component="div"
          count={sorted.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(+e.target.value); setPage(0); }}
          rowsPerPageOptions={[25, 50, 100, 200]}
        />
      </Box>
    </Paper>
  );
}
