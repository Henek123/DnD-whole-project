import "./App.css";
import Main from "./components/Main";

function App({ theme }) {
  return (
    <div className="App" id="main-container" data-theme={theme}>
      <Main />
      <footer className="footer">
        <p>©2023, Built and designed by Artur Bieniek</p>
      </footer>
    </div>
  );
}

export default App;
