import { TextField, Typography } from '@mui/material';

export default function EditableCell({ value, type, isEditing, onChange }) {
  if (!isEditing) {
    return (
      <Typography variant="body2" noWrap sx={{ px: 0.5 }}>
        {value}
      </Typography>
    );
  }
  return (
    <TextField
      size="small"
      type={type === 'number' ? 'number' : 'text'}
      value={value ?? ''}
      onChange={e => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
      variant="outlined"
      fullWidth
      autoFocus
      sx={{ '& .MuiInputBase-input': { py: 0.5, px: 1 } }}
    />
  );
}
