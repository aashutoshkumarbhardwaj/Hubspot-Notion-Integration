import { IntegrationForm } from './integration-form';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>connect.</h1>
          <p>integration manager for your workflow</p>
        </div>
      </header>
      <main className="app-main">
        <IntegrationForm />
      </main>
    </div>
  );
}

export default App;
