import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { TableProvider } from './context/TableContext';
import DataTable from './components/Tables/DataTable';

const theme = createTheme({
  palette: {
    background: { default: '#f5f5f5' },
  },
  typography: { fontFamily: 'Roboto, sans-serif' },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TableProvider>
        <DataTable />
      </TableProvider>
    </ThemeProvider>
  );
}
