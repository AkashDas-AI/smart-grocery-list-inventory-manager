import { Routes, Route } from 'react-router-dom';
import DesignSystemPreview from './pages/DesignSystemPreview';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DesignSystemPreview />} />
    </Routes>
  );
}
