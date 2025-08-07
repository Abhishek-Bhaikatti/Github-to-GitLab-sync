
import React from 'react';
import { ApolloClient, InMemoryCache, ApolloProvider } from '@apollo/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { UserProvider } from './contexts/UserContext';
import NavigationBar from './components/NavigationBar';
import Dashboard from './pages/Dashboard';
import Calculator from './pages/Calculator';

const client = new ApolloClient({
  uri: 'https://spacex-production.up.railway.app/',
  cache: new InMemoryCache(),
});

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#e57373',
    },
  },
});

function App() {
  return (
    // <ThemeProvider theme={theme}>
    //   <CssBaseline />
      <ApolloProvider client={client}>
        <UserProvider>
          <Router>
            <NavigationBar />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/calculator" element={<Calculator />} />
            </Routes>
          </Router>
        </UserProvider>
      </ApolloProvider>
   // </ThemeProvider>
  );
}

export default App;
