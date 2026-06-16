import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/Login/LoginPage.jsx';
import CadastroPage from './pages/Cadastro/CadastroPage.jsx';
import ClientePainel from './pages/ClientePainel/ClientePainel.jsx';
import PrestadorPainel from './pages/PrestadorPainel/PrestadorPainel.jsx';
import SuporteLoginPage from './pages/SuporteLogin/SuporteLoginPage.jsx';
import SuporteKanban from './pages/SuporteKanban/SuporteKanban.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/painel" element={<PrestadorPainel />} />
        <Route path="/cliente/painel" element={<ClientePainel />} />
        <Route path="/suporte/login" element={<SuporteLoginPage />} />
        <Route path="/suporte/painel" element={<SuporteKanban />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
