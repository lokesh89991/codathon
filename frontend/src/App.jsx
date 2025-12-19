import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Generate from './pages/Generate';
import QuestionSets from './pages/QuestionSets';
import ViewQuestionSet from './pages/ViewQuestionSet';

function App() {
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated() ? (
              <Navigate to="/generate" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/generate"
          element={
            <ProtectedRoute>
              <Generate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/question-sets"
          element={
            <ProtectedRoute>
              <QuestionSets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/question-sets/:id"
          element={
            <ProtectedRoute>
              <ViewQuestionSet />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;

