import React from 'react';
import { useTemplateStore } from './store/template-store';
import './App.css';

import { PdfFieldMapper } from './components/PdfFieldMapper';

function App() {
  // template state is no longer used in simplified mapper
  const [user, setUser] = React.useState<{id:string,procoreId:string}|null>(null);

  React.useEffect(() => {
    // fetch logged-in user
    fetch('/api/auth/me', { credentials: 'include' })
      .then((r) => r.json())
      .then((u) => setUser(u))
      .catch(() => {});
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>PDF Field Mapper</h1>
        {user ? (
          <p>Logged in as {user.procoreId}</p>
        ) : (
          <a href="/api/auth/login" className="btn btn-primary">Login with Procore</a>
        )}
      </header>

      <div className="app-body">
        <PdfFieldMapper />
      </div>
    </div>
  );
}

export default App;
