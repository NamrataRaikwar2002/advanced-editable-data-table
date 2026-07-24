import {
  Box, TextField, Button, Chip, Typography, IconButton, Tooltip, Stack
} from '@mui/material';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import DownloadIcon from '@mui/icons-material/Download';
import SaveIcon from '@mui/icons-material/Save';

export default function TableToolbar({
  filters, onFilterChange, onClearFilters,
  unsavedCount, onExport, onCommitAll,
  columns,
}) {
  const filterableCols = columns.filter(c => c.key !== 'id');

  return (
    <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" alignitems="center" justifyContent="space-between" sx={{ marginBottom:'20px', display:'flex', justifyContent:"space-between"}} mb={5}>
        <Typography variant="h6" fontWeight={700}>Employee Data Table</Typography>
        <Stack direction="row" spacing={1} alignitems="center">
          {unsavedCount > 0 && (
            <>
              <Chip
                label={`${unsavedCount} unsaved change${unsavedCount > 1 ? 's' : ''}`}
                color="warning"
                size="small"
              />
              <Tooltip title="Commit all changes">
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  startIcon={<SaveIcon />}
                  onClick={onCommitAll}
                >
                  Save All
                </Button>
              </Tooltip>
            </>
          )}
          <Tooltip title="Export to CSV">
            <Button
              size="small"
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={onExport}
            >
              Export CSV
            </Button>
          </Tooltip>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
        {filterableCols.map(col => (
          <TextField
            key={col.key}
            label={`Filter ${col.label}`}
            size="small"
            value={filters[col.key] || ''}
            onChange={e => onFilterChange(col.key, e.target.value)}
            sx={{ minWidth: 130 }}
          />
        ))}
        <Tooltip title="Clear all filters">
          <IconButton onClick={onClearFilters} color="default">
            <FilterListOffIcon />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}
